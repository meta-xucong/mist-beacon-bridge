"""Repackage the verified, prebuilt full game. No private build inputs required."""
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
version = json.loads((root / 'package.json').read_text(encoding='utf-8'))['version']
page = '雾海灯塔队.html'
notice = '题库来源与许可.txt'
# Release fingerprints refer to the tested personal HTML and its accompanying notice.
expected = {
    '1.0.0-rc.1': {
        page: 'eb4143eb6498e5ff612f18c65731473f5c1fa489fcb8fab7e9bb3ead98d9e495',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.92.0': {
        page: 'e886c794ea11b59570b437fb2e491d477c5bf375e8a0dbc5bdab2cd889c2821a',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.91.3': {
        page: '935e91880231f31acb48cd9b94f74151f8ffd358e66199357f8bd0fcd1980e2a',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.91.2': {
        page: 'e28900068f9d89fffa77b375db6196b255d41780b51b13b5e23ff6f498cb84fc',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.91.1': {
        page: '540fc52b893957f1ba10698faeb6dd2185a800369c17ebacccdf81d8c21b6f21',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.91.0': {
        page: 'a4e1f21718a5c67b95af7ba9dc8887734cfa71b6bd680db90a8345818b2cdab6',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.90.0': {
        page: 'e49bd99851395d46ef2455a716510a3dec54564183a6918889e4ec528028228b',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.80.0': {
        page: '263c8f1d20e9ee4b4c109c0e4bacc6b6e1877f464cb335641cd1e2a6da69b8a4',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.79.0': {
        page: 'fdbcc3593f68c71c195cc13b276e9b3e591dc717dea3b7ce7925fb6ccbdb9adf',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.78.0': {
        page: 'f7b4a0450714b1c3b7b5daaece73a4564e5352e9c8ac4003fe6c25f43475b3c5',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.77.0': {
        page: '9a27399959866631956a0c27da204cbcc00455e9dbb018dec4b850e50d2cd91c',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.76.0': {
        page: '388c0b70ca89e570e578397d1a97d491f042b67168c857cb463b86890407f1f0',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.75.0': {
        page: '80d0d2587448aa8ba7d4a9cc1bd0b40810213809c44ef3a98867b0a731d3fa72',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.74.0': {
        page: 'fe3f69cdbf5864b58ea484ba24aecbb32e99a53bb4312a90b4897e449ecb4632',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.73.0': {
        page: '243d52311f751738583ff533fd56f4f941bb46a4c4da017250ca8ed45ba0728f',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.72.0': {
        page: '57771440c28329b684e2f58595553e24132ad41b58bbdba4f28cb5c6d63b154f',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.71.0': {
        page: '65485dfc5d3c6b5e0ae83e3d2c36081929ba073e8c894b5503c99828ef91ed09',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.70.0': {
        page: '251383edd47e1dce009fef63c057fc0761b90c106e8476dfa943fa6adc98111f',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.69.0': {
        page: 'f8b2b587da878e0b5fa89c98856bd0c22e0b418a450a0e33f8b3bb9591a4edf9',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.68.0': {
        page: '839b58dcc54493d55bfd8c00d94a63155f77e02af944ab5c1333e20521bccf79',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.67.0': {
        page: 'fd0f855112e56b6ab40e3545b40d3655141c0c3c179f40182a6e0c75088eb2f7',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.66.0': {
        page: '88dd38b62f372b222c21672b085a01ae6da555ce747d1a88d4135c7b906e69c0',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.65.0': {
        page: '6b81d4dc33abb5e7c846bbd3e28fd7cc0a2ccccbdf0be084bce1e97c6a4dd117',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.64.0': {
        page: 'e91091a267467817d6d36e2e6baed7d4521cf9c570d3b752990747b6b7fc8c9b',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.63.0': {
        page: '00f8e658867d70fa60cc85f9cdb49438be45004c5c80f86981fb18cb5762930d',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.62.0': {
        page: '4c7882e80f7deebf3522f9ef211094ebffc4c5d52fdbb8b7734b223ba87a0bc7',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.61.0': {
        page: '482d76cb7564d2962fc42b4a8e7c1a295d56dfb2ea0d36a03e84b0127150aaf6',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.60.0': {
        page: 'e3224d457df295fb1fd3c1098f8447fdab9c856012f4ecfd9cb77752edb3a9fc',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.59.0': {
        page: '3db50570540fefecb5b99a3d8ba2b76b9a9b3afdb538976bdb6a71490aaf2e8a',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.58.0': {
        page: 'b96c5384b64ddae9538c30aa2682bb4b96423e312619ed3e6d3c8d023c826c2f',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.57.0': {
        page: 'd961922effb9631f7e9f61701dac326677bb6a9d32af5d7f8174ee57f803c33f',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.56.0': {
        page: '286adc6b9a447c7cd544453b1fad42c8f867cbacf0193ae1af1dbd75ef380a7b',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.55.0': {
        page: 'be6322e8f6480e59c4197951f80a232a864e2ca2cb7d5edd2ad7b4720a802b21',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.54.0': {
        page: '6d8af158eab38f98fa9861569f8505ae041e21c6244c09a0131f7686d3b8a386',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.53.0': {
        page: '154aea52459316b44903c4d3137bd842260cd9cacc67938e6b545ecda7b9a8c8',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.52.1': {
        page: 'fd5584c3b9db82c08e52d369f198684d57ed2bec2f504ad3198c6e175826d571',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.52.0': {
        page: 'd72fcc7e11a26c5aa35a6bd63dc9ded94c5a2c9748f972c58c310d760d9b6bf9',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.51.0': {
        page: '2c85cf5f4894de4e8250bad45370e2bcbad3a87235fa0dcb17189fe2e3625ae6',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.50.2': {
        page: '221d1547029803acb51cbc907f8b0dd6603a5b2364c0e74b5422aa4b9f59964a',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.50.1': {
        page: 'd4a03e55b8050999df26b8aa21d943e52b8f3edd9079843f8b668dbdf8d1759f',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.50.0': {
        page: '9d080d959029222e016e53c03d3f0a337fc278a35863b217b0283f46c21f516c',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.49.1': {
        page: 'a9a7e3f52b08139421f8b3e24c9827951a1bfe3f15857fb646fd6788a762fabf',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.49.0': {
        page: 'a90fcf226d4785e244687ff0aeaa410d2e12c8c52d16915b3a40f80250d705f2',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.48.0': {
        page: 'a714d7d657efe049e5c7d5545cb956ef7bcde4364a7c89d9a8d6aee17ec3d967',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.47.0': {
        page: 'd86488f7fed721bae647f81f10f63ad63d4fb8f5bd3bb2b52aecdd3f7c53dbed',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.46.0': {
        page: '0c18804c0af6b825e48e85db87943ab301b0e98a37f860086fd7a4e0ca259a3c',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.45.0': {
        page: 'd8c0bca088530089bb1e3aaec320773fc5e86ab696955310e0507f1bab884781',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.44.0': {
        page: '6abb0537489524ca7ad4edf04ee878633793fa1843530fb1103b2ee48467a00a',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.43.0': {
        page: 'ddef950d9eebe1040e238af95b847f45635e174bfc9f8cdf44155ad8fcfe2933',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.42.0': {
        page: '6a51f1d8378b77b6512ab6aaacb9a7dc66e21e83dd633ebff7ef7be65b809e47',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.41.0': {
        page: '065b5579e985e1656169ef95654f934f6d7aa850edbdebaca42216093163fe5a',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.40.0': {
        page: 'b97fff6605afb3de90da30b5230a51d052c8872f20de1f14aa7d7801b69b9d1e',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.39.0': {
        page: '1ee850ea9ff5e69fdd9d51411c31df55ccafb3952148332435d27a867c6122bb',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.38.1': {
        page: 'df2da912a001290542186ebda9264b7f86a901642b13543f1fe127741d9b5829',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.36.0': {
        page: '4be8481b3532eea629743cf48369ab748ec0a5d3b5f144ec352b306393df1820',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.35.0': {
        page: '8035771670fa85d49aca9f0dcec0cf11f761730349a036c3fa0eb03d7aa28876',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.34.0': {
        page: '9af5a6658aa8b2f863c2c528f23278f58f18e45a96b8b5c258ae6fec59be18fb',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.33.0': {
        page: 'f2f692a1705f27ad098325046d831cc0532a930f14caaba35c5958a5d13a581d',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.32.0': {
        page: '4d09b2304047f144795733c712a1d516bfb9ac85906ccbf687296f70cc71b132',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.31.0': {
        page: '3dd329056f632d97b059ab80b18f76ea7682a756d4ff62f9b93c9e1adf6b430e',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.30.0': {
        page: 'd60d69e8fb815212dbbf0a5eb6a4731b8fd8665fc5d2c46b8299285e3d30a81e',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.29.0': {
        page: 'de12f2c19c08dd1e8414a74d27f1a98be41b9c0065e016935280babbd93784be',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.28.0': {
        page: '10223c14c2146c42676fc8ad8c96edcf8c7fa83020ba47fef45732b1de808675',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.27.0': {
        page: 'd3d8988bebca8f7e6b95101d44ecd06b9b00650f94be20be9ee7ca60465bd892',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.26.0': {
        page: '045543bddd3648d07ac9c8f98fc3e74744f51583fcf82c405d66de54cba47f1f',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.25.0': {
        page: '4d1be9e452d0d6389e2807dabb125f8a3b0581872ad2a8bb817b8b40a240db85',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.24.0': {
        page: '598f150b7c611083f4f78ec65613e6174031cded410a0c1aef20ff67bc1d12f4',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.23.0': {
        page: '7b73e695307a7b7e901da60d270b58266da277c318c7ee44bb2e0db57025370a',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.22.0': {
        page: 'e8db2d0792c73e18cb61d36022fa42c206563b83c0362cf1394b4ca63835d552',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.21.0': {
        page: 'f00afd4cc8dc640e93e2f2ba7620a469f0b477c304f22558d7e9a7cde9fff723',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.20.0': {
        page: 'bc2d7ac604571fdc6bd6bb7bd83cad606c5b56bb98d76475e7ae5e63dbc6c67d',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.19.0': {
        page: '5b5d270206f21f89e6b9d5d5abcff8afc21433f43dfe75014e00813adac800dc',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.14.0': {
        page: '53354dc733eb14a21434a2ee0ab0f5cb0c067e52dec53678a846c962132c4ec6',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.16.0': {
        page: 'dc7da51facae0bb774327b8e5adc59dcceccb665b0ab0ff9b5038297dfe29dab',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.15.0': {
        page: '96b4b7ec4d7d6bdbbdd34da4a8f7a71c0adf0fccf10328012e787b2a6c135105',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.14.1': {
        page: '04a178fa29dc916362cc3e9cb701c8b4496196000e923a6e20077ef6412bd2f6',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    }
}
# The root HTML remains the reviewed asset source. Package the game actually tested.
subprocess.run(['node', 'scripts/accounts.mjs', '--build'], cwd=root, check=True)
files = {}
for name, digest in expected[version].items():
    source = root / 'dist/account-game.html' if name == page and version in ('0.51.0','0.52.0','0.52.1','0.53.0','0.54.0','0.55.0','0.56.0','0.57.0','0.58.0','0.59.0','0.60.0','0.61.0','0.62.0','0.63.0','0.64.0','0.65.0','0.66.0','0.67.0','0.68.0','0.69.0','0.70.0','0.71.0','0.72.0','0.73.0','0.74.0','0.75.0','0.76.0','0.77.0','0.78.0','0.79.0','0.80.0','0.90.0','0.91.0','0.91.1','0.91.2','0.91.3','0.92.0','1.0.0-rc.1') else root / name
    data = source.read_bytes()
    if sha256(data).hexdigest() != digest:
        raise ValueError(f'请复核全册版及来源说明，文件摘要不符 {name}')
    files[name] = data
if len(set(re.findall(rb'Q_[a-z0-9_]+_rjb_[a-z0-9_]+', files[page]))) != 12272:
    raise ValueError('全册题卡数不符')

# Bundle the optional account service. No node_modules or database in the archive.
files['scripts/accounts.mjs'] = (root / 'dist/accounts.mjs').read_bytes()
files['package.json'] = (json.dumps({
    'name': 'mist-beacon-bridge-play', 'version': version, 'private': True,
    'engines': {'node': '>=24'}, 'scripts': {'start': 'node scripts/accounts.mjs'},
}, indent=2) + '\n').encode()
files['启动账号版.cmd'] = (root / '启动账号版.cmd').read_text(encoding='ascii').replace('\n', '\r\n').encode('ascii')
files['QR-LICENSE.txt'] = (root / 'server/QR-LICENSE.txt').read_bytes()
files['开始试玩.txt'] = f"""雾海灯塔队 · 逆潮归航 v{version}

联网版 https://case.aiself.vip/game/ 可使用云存档和全服排行榜，版本以页面为准。
解压整个文件夹，再用 Chrome 或 Edge 打开「{page}」。
点「出发救援」选择伙伴。出发前可点「家长换教材」。四岛和全册题库均可离线玩。
数线上点位置，珠串上拨十位和个位，也能切换键盘。摆好以后点「提交」。
第一岛通关后，从「小游戏」里的纸船进入苔桥灯会。选一片水面，点榕树或纸船可以看自己的航迹。
二下数学可以排船、点灯、拼星图。港口的「短练」可以分开回看求助和错题。
新档第一关答对点灯，先出招再挡浪，攒满闪电就能一击破雾。体力条上的「试招」不花回合。
选救生圈，再点小蟹收网。错过了也能去桥洞找它。小蟹下场能护绳。
出招、首次支援或跟着射星的伙伴会记下打赢的关卡。每只伙伴每站只记一次，升级后普通战的大招更强。
从 1-3 开始，点招式出手，点头像换人。打开「接力」能看搭配，点「招式」返回。战后点「收获」看明细，第二章点「战报」看打法。
红旗船带队，绿旗小艇运货。送到才有送达章。反制雾怪后再拉动机关或接回小艇，可以合击。
最后一箭选救生圈带伙伴上船，选另一边就放它回海里，下次还能遇到。第二位留场拆招能带练或保星，第三位接准能打双箭。
看实线来招。盾挡火，剑截影，闪电破甲。换上双箭伙伴，从下往上沿光线发射。按住能看走向，滑出可取消。
看见贝壳时可选择捞贝，失手能免费追击。三人齐时，看头像旁的招式。轻击和守击的两位谁先出手都行，换第三位接准再收弓。
彩鳞和捞贝都拿到后再进原关就能连星。蓝星先手，第三位接错还能靠追击拿一星。双星先手，第三位顺着光路给①②各选一把弓，再点第一把可撤回。两箭都接准得两星。断连保留纪录和旗。
单关最高到过十二星，下次就能织帆。先看两条路各带什么图案，凑齐日、月、晶就能升帆。三场都接准又没拿重，帆会发金光。
三位伙伴各点一颗星能织成合力帆。战前点试走看搭配，点头像换人。守护走蓝，追击走金。二阶可从第二棒帮忙，三阶还能从第三棒接星。
六面帆后，请星图上的伙伴领航并点星。每幅图留下三位领航者的合影，伙伴代接能带回彩星。
左蓝单星、右金双星。六面帆后，集齐双印，接准新帆纹，最后一箭可以逐星。点伙伴看步数，选左或右落在星星上。每组三个步数各一次，也可以直接清雾。
同关六幅星图全彩后，一场可连射六箭。全中拿极光冠，射空后换伙伴追羽星。中途收帆会保留已走的路。星图里能看到长出的翅膀和上一轮航迹。
星弓亮起时，瞄准爪印或星光。要救新伙伴，选左侧的网。
普通港点空星可以试另一招。满星后点右边带播放符号的星。原船和试船只比这一招，点「再挑战」才重新计分。
每岛的星伴可以带星盾或星火进塔、出海。点队伍里的星蛋能查看成长。
拆招前看伙伴头像下的双剑。换上这位伙伴接对招式可用双箭，每关初次拿彩鳞多得 2 灯贝。
外港首次救援，点船顶伙伴先手留盾，或第二棒领航破浪。没有合适伙伴时港口会派向导。
首次护航、合击分别得星鲸鳞，每枚抵星鲸帆 2 灯贝。买过帆会直接退回差价。重新挑战能补齐漏掉的奖励。
六岸拿金后进金环夜航。十位伙伴共六十张水图都拿金，就能点「星潮接力」。选好出发顺序，穿环换网，绕开礁石送三盏灯。
在海图上点「伙伴」右上角的「搭配」或「孵化」。可以换队长、比较候补和选择跟随的星伴。
每岛第 3 到 5 站藏有一枚星蛋。让两只伙伴接力有机会早些遇到它。胜利时没打开，回到伙伴页还能孵化。
吊桥漏挡时，两扣能帮你拉回船。先留住蓄力挡浪，或用两格蓄力稳桩。
胜利时奖励已入账。点队伍卡选队长回港，星标是队长，小屋旁的伙伴留港。后三岛答题前可点题旁的招式改招。
守住岛塔再救回对应港口的船，就能戴上船徽。船坞和第二章航图能看自己的船，集齐同港蓝金帆和本岛一枚彩鳞可给徽章镀金。
在救过的港口点「变潮」。挡浪攒盾，换伙伴配对晶石上的叶子、水泡或火焰，让回流线亮起来。换潮后可摘星、破晶、连击。
王冠晶先留一格亮起来，再最后打碎。银章或铜章可点「原局补金」重打，沿着线能看到回流会打中哪颗晶石。
集齐 33 枚金章后，从航图上方进入星座远航。每段选一港，按菱形图案点亮星星，过三港就能挂上新星座。
第二趟起，风鲸比招数，镜鲸看同伴首尾呼应，双子鲸只用两只伙伴。每趟两颗珠可伴游，三珠变彩，三金珠戴冠。
拿齐三颗珠，三港的最后一击各用一种属性，鲸就会喷出三种颜色。点航图上的鲸，可选择同行或收起。
八种星座集齐后，按三个头像轮流让伙伴打出最后一击，船上会出现三道流星。
第二章首领战可以先选想学的合击。招式卡上的「试招」不会改成绩，正式获胜后才能学会。
在「小游戏 → 找伙伴」选「寻找足迹」。结伴、点亮故乡的塔后碰爪，收好星印。
解谜、伙伴寻访、打捞、委托和比赛集中在「小游戏」。返回时先回原分类，再回海图。
家长换书可先选学段，再选学科和册次。备份请到家庭区的「档案管理」。

希望分开保存每位玩家的冒险，可用账号版。需要 Node.js 24，无需安装其他依赖。
Windows 双击「启动账号版.cmd」，其他系统在解压目录运行 npm start。
保留窗口，打开 http://127.0.0.1:4195/ 。默认只在本机运行，按 Ctrl+C 可停止。
家长用邮箱和密码注册。下载并妥善保管最新的找回文件，任何拿到文件的人都能修改密码。
不发邮件或验证码。忘记密码要用该文件。两者都丢失无法找回，登录时可在「账号安全」重制文件。
每个家庭可以添加五位玩家。点船徽开始，港口或战斗暂停页点「换船」。共用设备请退出。
新浏览器选择「家长授权」，本机版将链接复制到另一个浏览器的「授权设备」。核对图案，选船并确认。
在选船时打开「冒险榜」，分别选择自动上传和公开排名。单机过关、结伴、解谜、归航后自动记录。无需等人。
在「我的船」或「港口」打开冒险榜。点五个图标切换分榜。周、月、季分开统计。双潮、四港和星野练习不计分。
家长选船时可开启云存档，含学习记录。跨设备需连接同一套服务。纯离线版与其他网址通过备份文件导入。
在个人设备上选「记住」，联网打开云档后可离线继续，离线入口最多 24 小时。共用设备请勿勾选。
云档在暂停或港口点「云档」管理。导入只添加副本。两端进度不同可选「两份都留」。删除请由家长在管理玩家页操作。
同一账号服务内每艘船独立计分。每张榜满 10 艘已公开且有成绩的船显示名次。首个不足整季的季度为试航。
徽章达标自动获得。完整季度结束后留 48 小时补传，再按综合名次追加船饰。同分同奖。到「赛季宝箱」点外观试装。
想和朋友比成绩，请使用同一个服务。每台电脑各自运行的服务数据独立。直接打开网页只能看本机进度。
家庭账号数据保存在本目录的 .runtime。升级时保留它，并保持浏览器、端口和网址不变。

继续游戏时请使用同一浏览器、同一文件位置或同一网址。
直接打开文件和使用网址分别存档。不要将新生成的 .runtime 目录发给他人。
题库改编自 K12-KGraph，供非商业试玩。详见「{notice}」。
""".replace('\n', '\r\n').encode('utf-8-sig')

dest = root / 'dist' / f'mist-beacon-bridge-v{version}-full.zip'
dest.parent.mkdir(exist_ok=True)
with ZipFile(dest, 'w') as archive:
    for name, data in files.items():
        info = ZipInfo(name)
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=6)
with ZipFile(dest) as archive:
    if archive.namelist() != list(files) or any(archive.read(k) != v for k, v in files.items()):
        raise ValueError('解压校验未通过')
print(dest.name, dest.stat().st_size, sha256(dest.read_bytes()).hexdigest())

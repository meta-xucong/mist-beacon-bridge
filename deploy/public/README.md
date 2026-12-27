# 雾海灯塔队公网试航

## 构建与上线

1. 在项目根目录用 Node.js 24 安装锁定依赖。运行 `npm run build:v050`、`npm run test:v050`、`npm run check`。两章验收用 `npm run campaign:v050`。仅编译服务使用 `node scripts/accounts.mjs --build`。本机默认仍只监听回环地址。
   手机首次访问另跑 `node tests/v050-mobile.mjs`。公网已更新后可加 `--live` 验证手机宽高，或加 `--live --cold` 在全新 Chrome 会话记录限速首访。用 `PLAY_URL` 指向受测游戏入口，并运行 `node tests/full.mjs --personal --homeward --island-routes --v050 --web-guest --published`，分别加 `--desktop` 或 `--short` 检查鼠标与横屏触控。测试不会加入已有玩家的家庭。
2. `python deploy/public/package.py artifacts/v050/stage.sh` 从 `dist/public-game/manifest.json` 和 `dist/accounts.mjs` 打包。只允许 48 项（服务端程序、清单、网页、许可、游戏脚本、课程数据与两组各 21 张图集），按文件和整体两次校验。记录输出的完整版本摘要。生成的传输任务只在已验证主机身份的加密管理连接内执行。登录参数、私钥、数据卷和测试资料不能放入版本库或静态目录。
3. 先确认数据库已有可用备份。只允许在指定案例主机操作。通过原管理连接执行暂存任务，并检查 STAGED 摘要。在同一受控环境将 `activate.py` 和 `game.nginx` 作为输入，调用 `locked(rev, snippet, image)`。参数分别为上一步的 SHA-256、路由文件原始 bytes 和核对过的本地 Node 24 镜像内容 ID。首次配置的原始站点指纹来自案例台子。若站点已有新变化，合并检查并更新基线后再发布。
4. 容器用非特权用户、只读应用目录、独立内网、限额内存临时盘、外置数据目录运行。Nginx 用 Docker 服务名转发，保留原 HTTPS 地址和路径。服务进程监听全部容器接口的开关仅用于独立内网，不发布 Docker 端口。脚本只在首次增加路由或路由有变化时校验并平滑重载网关。程序更新时可能短暂重连。
5. 宿主机把 `maintain.py` 放在 `/opt/mist-beacon/`，把两份同名 systemd 单元放到对应单元目录。已启用 `mist-beacon-check.timer`，首次部署后核对 `systemctl show -p Result mist-beacon-check.service` 和 `journalctl -u mist-beacon-check.service`。每分钟检查内网、网关和游戏健康接口，数据库约四分钟一份在线快照，保留最近六份和按天选取的副本，最长七天。备份只在本机，容量和磁盘故障仍需运维跟进。
6. 检查 `https://case.aiself.vip/game/healthz`、原首页摘要和完整浏览器流程。命令 `node tests/v050-ui.mjs --live` 会访问真实服务、创建临时家庭、验证接续并注销。常规测试不带该参数，隔离数据目录。万人模拟只可运行本地脚本 `node tests/v050-capacity.mjs`。不要向公网填充假名次。

## 恢复

- 发布脚本捕获启动或路由检查失败后恢复原程序和配置，保留数据库。后续手动回退需检查版本与库结构兼容、停写并获取维护锁。确认无其他进程使用卷后选用已验证的只读旧版本，同一时刻只允许一个服务进程写入。
- 灾备演练取最新完整快照复制到隔离目录。检查 `PRAGMA quick_check`、`PRAGMA foreign_key_check` 和版本后，用相同镜像在无网络容器以副本启动，仅在容器内访问健康检查和首页。禁止用生产目录做演练。
- 真实事故先停止同步、上榜和发奖。核对停服前最后一笔操作、已注销家庭和撤权记录。无法确认时保持受影响账号和成绩不可见，不直接替换线上数据库。尤其不能混用旧快照与当前 WAL 文件。
- 案例展厅和游戏共用浏览器来源。所有新增案例必须经过同一维护方检查。若要开放第三方上传，先迁移至游戏独立 HTTPS 来源并做存档迁移验证。

## 弱网传输

V0.50.2 的入口优化只设置当前共用网关的独立网络命名空间，适用于经过该网关的新连接。宿主机的默认算法保持原值，其他独立网络命名空间不变。网关重建或重启后应重新核对。游戏容器单独换版无需再次修改。

在已核对的服务器上使用本目录的 `sudo python3 edge-delivery.py apply`，脚本检查服务与容器、加载系统自带的 BBR、切换后复查并在失败时回退。使用 `sudo python3 edge-delivery.py restore` 恢复网关 CUBIC。恢复不会强制卸载仍被使用的内核模块。保留系统自带启动配置，不写全机 sysctl，也不开放新端口。

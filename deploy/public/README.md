# 雾海灯塔队公网试航

## 构建与上线

1. 在项目根目录用 Node.js 24 安装锁定依赖。运行 `npm run build:v050`、`npm run test:v050`、`npm run check`。两章验收用 `npm run campaign:v050`。仅编译服务使用 `node scripts/accounts.mjs --build`。本机默认仍只监听回环地址。
   手机首次访问另跑 `node tests/v050-mobile.mjs`。公网已更新后可加 `--live` 验证手机宽高，或加 `--live --cold` 在全新 Chrome 会话记录限速首访。用 `PLAY_URL` 指向受测游戏入口，并运行 `node tests/full.mjs --personal --homeward --island-routes --v050 --web-guest --published`，分别加 `--desktop` 或 `--short` 检查鼠标与横屏触控。测试不会加入已有玩家的家庭。
2. `python deploy/public/package.py artifacts/v050/stage.sh` 从 `dist/public-game/manifest.json` 和 `dist/accounts.mjs` 打包。V0.99.12 只允许 86 项（服务端程序、清单、网页、许可、游戏脚本、课程数据与两组各 40 张图集），按文件和整体两次校验。记录输出的完整版本摘要。生成的传输任务只在已验证主机身份的加密管理连接内执行。登录参数、私钥、数据卷和测试资料不能放入版本库或静态目录。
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

共用网关在独立网络命名空间启用 BBR。宿主机和其他容器保持原值。独立的 `mist-beacon-edge.service` 随系统和 Docker 启动，检查已运行的实例并监听 Compose 网关启动事件。正常时每 30 秒复核一次，暂时找不到目标或模块时每 5 秒重试，事件流断开时由 systemd 拉起服务。无需重启网站、数据库或游戏容器。效果适用于新连接。

脚本依赖 Linux、systemd、Docker CLI、Python 3、nsenter、sysctl 和系统提供的 tcp_bbr 模块。目标为本机案例站对应的 deploy 项目、edge 服务、单一实例 1、deploy_default 网络。地址变化、网关改名或迁到其他项目时先复核匹配条件。若网关被显式设置为其他算法，脚本拒绝覆盖。自动恢复不依赖 HTTP，原有巡检继续负责站点路由、游戏健康和快照。

首次安装时在授权服务器上核对同名文件，更新前保存当前版本。从本目录运行以下命令。

```sh
sudo install -o root -g root -m 0644 edge-delivery.py /opt/mist-beacon/edge-delivery.py
sudo install -o root -g root -m 0644 mist-beacon-edge.service /etc/systemd/system/mist-beacon-edge.service
sudo systemd-analyze verify /etc/systemd/system/mist-beacon-edge.service
sudo systemctl daemon-reload
sudo systemctl enable --now mist-beacon-edge.service
```

替换了已运行版本的文件时，用 `sudo systemctl restart mist-beacon-edge.service` 重新加载监听进程。用 `sudo systemctl is-enabled mist-beacon-edge.service` 和 `sudo systemctl is-active mist-beacon-edge.service` 核对启动状态。用 `sudo python3 -IB /opt/mist-beacon/edge-delivery.py check` 验证实际算法及首页与游戏接口。故障查看 `sudo journalctl -u mist-beacon-edge.service -n 30`。在仓库根目录使用 Python 3.11 或更高版本执行 `python -B tests/edge_delivery_test.py` 可离线测试，测试不修改真实系统。

需要撤销时，先执行 `sudo systemctl disable --now mist-beacon-edge.service`，再执行 `sudo python3 -IB /opt/mist-beacon/edge-delivery.py restore`。这会将网关恢复为 CUBIC，保留内核中已经加载的模块。重新启用服务即可再次应用 BBR。

## 从展厅到游戏的冷启动

展厅在独立的案例仓库发布。使用 case-publish 导出已核对指纹的站点副本，运行 `node deploy/public/gallery.mjs <导出的public目录> <新的HTML路径>`。只在该副本内用生成物替换首页，保留原有 gallery.css、gallery.js、mark.svg、两张原图和 mist-beacon 的两张响应式预览。运行 `node tests/gallery.mjs <导出的public目录>`，再执行展厅原有的二维码、图解、分享与布局检查。通过展厅的发布锁和提交指纹切换版本。更新样式、交互或封面后要重新打包，模板变化时先审核生成器的匹配条件。不要把生成器、测试、备份或日志放入 public。

首页和游戏入口各有 14 KiB 压缩预算。展厅不提前访问游戏或账号接口。需要清晰封面时仅获取可见卡片，省略凭据，点击进入即取消。公网游戏用 `npm run build:v050` 一起构建引擎和服务端。登船程序、引擎、题库按当次页面中的长度和摘要验收，连续 2450 毫秒没有收到新字节时仅补取未完成的公开文件，每项最多一次。浏览器是否选择新连接取决于实现。不得把这一重试逻辑扩展到登录、成绩或存档写入。

1. 本地运行 `node tests/v050-startup.mjs`、`npm run test:v050`、`node --test tests/v050-performance.test.mjs` 与 `npm run check`。检查断流、迟到响应、同长度错误文件、离线重开、答题与切档。
2. 上线后运行 `node tests/gallery-cold.mjs --live --direct --phone --runs=24`。去掉 `--direct --phone` 后用默认网络轮换竖屏、横屏和桌面。用 `--mbps=4` 或 `--mbps=1` 同时模拟网络限速和 CPU 降速。各次都开新浏览器，从展厅点到出发，并等待能选伙伴。记录首屏、跳转、总时间、补取次数、最长时间和所有失败，切勿只取最快值。
3. 用 `node tests/v050-mobile.mjs --live --gallery` 验证手机布局和答题。出现连接重置时，用浏览器连接事件对齐第一个请求和重试时间，不能只根据最终导航条目推断首发时间。调试记录只留本机，不采集已登录用户的浏览数据。

---
title: "用 Google Colab 免费 GPU 跑 llama.cpp：Cloudflare 隧道接入本地 Agent 实战"
date: 2026-12-07T10:00:00+08:00
lastmod: 2026-12-07T10:00:00+08:00
draft: false
tags: ["AI", "llama.cpp", "Colab", "Cloudflare", "内网穿透", "Agent"]
categories: ["AI"]
author: "百里"
comment: false
toc: true
reward: true
featuredImage: "https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211114208.png"

---

> 没有本地显卡，也能拥有属于自己的大模型推理服务。本文记录如何用 Google Colab 的免费 Tesla T4 GPU 跑起 llama.cpp，再用 Cloudflare Tunnel 把服务安全地暴露到公网，让本地 Agent 直接调用。

- 运行最近最火的模型：`Qwen4-35B-A3B-GGUF:UD-IQ1_S` Colab 最大速度能达到近 50 tk/s

![star](https://cdn.jsdelivr.net/gh/yezihack/assets/b/star.png)
![tihu](https://cdn.jsdelivr.net/gh/yezihack/assets/b/tihu.png)

---

## 1.1. 整体思路

Colab 提供免费的 GPU（通常是 Tesla T4），但容器生命周期短暂、没有公网 IP。解决思路分三步：

1. 在 Colab 里用 `llama-server` 起一个 OpenAI 兼容的 HTTP 服务；
2. 用 `cloudflared` 把 `127.0.0.1:9931` 映射成一个公网 HTTPS 地址；
3. 本地 Agent（Claude Code / Cline / 自研程序）把这个地址当成 OpenAI Base URL 调用。

```txt
本地 Agent  ──HTTPS──▶  Cloudflare 边缘节点  ──隧道──▶  Colab:9931(llama-server)
```

用到的地址：

- Colab：<https://colab.research.google.com/>
- llama.cpp 安装：<https://llama.app/>
- HuggingFace: <https://huggingface.co/>
- Cloudflare Tunnels：<https://dash.cloudflare.com/>

---

## 1.2. 创建笔记本并连接 GPU

1. 打开 <https://colab.research.google.com/>
2. 打开 Colab，点击「文件 → 新建笔记本」；
3. 如果没登陆、则会引导登陆的

![20261210112644](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210112644.png)
![20261210112733](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210112733.png)
![20261210112746](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210112746.png)

1. 点击右上角「连接 → 更改运行时类型」，硬件加速器选择 **T4 GPU**；
![20261210133154](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210133154.png)
![20261210133220](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210133220.png)

2. 连接后会分配一台 Linux 虚拟机（Ubuntu 24.04)，下面所有命令都在 Colab 的代码单元格或终端里执行。
3. 不一定能申请到，我的经验是一般中国时区的上午10:00~10:30点左右，下午几乎申请不到。（为什么是上午10点，对应着美国德克萨斯州20点）
![20261210133347](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210133347.png)
![20261210133319](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210133319.png)
连接终端
![20261210133537](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210133537.png)
 
---

## 1.3. 检查环境

先确认显卡、内存、磁盘和系统信息：

```sh
nvidia-smi && free -mh && df -h && cat /etc/os-release && uname -a && curl -s cip.cc
```

![20261210133825](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210133825.png)

输出要点：

| 项目 | 说明 |
| --- | --- |
| `nvidia-smi` | 确认 T4 已被识别、CUDA 版本、显存占用 |
| `free -mh` | Colab 通常给 12~13 GB 内存 |
| `df -h` | 注意 Colab 磁盘约 100 GB，模型别下太大 |
| `cip.cc` | 查看出口 IP 与归属地，验证网络可用 |

> **Tesla T4**：2018 年发布的数据中心入门级显卡，性能大致相当于 RTX 2070，带宽约 320 GB/s，功耗仅 70 W。跑 4B 量化模型绰绰有余。

---

## 1.4. 安装 llama.cpp

官方一键安装脚本：

```sh
curl -LsSf https://llama.app/install.sh | FORCE_UPDATE=1 sh && echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bash_profile && source ~/.bash_profile
```

验证：

```sh
llama --help
llama serve --help
```

![20261210134135](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210134135.png)

---

## 1.5. 下载并运行模型

- <https://huggingface.co>

- Tesla T4 15G
- 内存：12G
- CPU：1核

这次我们下载 `Qwen4-35B-A3B-GGUF` MOE模型，显存+内存 之和大于模型

![20261210141159](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210141159.png)

### 1.5.1. 可选模型

- <https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF>

![20261210143616](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210143616.png)
![20261210134719](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210134719.png)
![20261210134754](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210134754.png)

### 1.5.2. 启动服务

`llama serve -hf` 支持直接从 Hugging Face 拉取指定量化版本，无需手动下载：

首次运行会下载模型，耐心等日志出现 `server is listening on http://127.0.0.1:9931` 表示模型已经运行成功。

```sh
# 直接运行进入交互模式
llama cli -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ1_S
```

运行进来了、速度只有 40.9 t/s, 继续优化一下，看看能不能再提升一下

![20261210141423](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210141423.png)

![20261210141657](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210141657.png)

```bash
# 41.74 tk/s
llama server -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ1_S -fa on -ctk q8_0 -ctv q8_0 --alias qwen4-35b --port 9931 -lv 4  

# 42.81 tk/s
llama server -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ1_S -fa on -ctk q8_0 -ctv q8_0 --fit on --spec-type draft-mtp --spec-draft-n-max 2 --alias qwen4-35b --port 9931 -lv 4  

# 49.70 tk/s
llama server -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ1_S -fa on -ctk q8_0 -ctv q8_0 --fit on --spec-type draft-mtp --spec-draft-n-max 1 --alias qwen4-35b --port 9931 -lv 4
```

```sh
# 推荐
nohup llama server -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ1_S \
  -fa on -ctk q8_0 -ctv q8_0 \
  --fit on \
  --spec-type draft-mtp --spec-draft-n-max 1 \
  --alias qwen4-35b \
  --port 9931 -lv 4 >> llama.log 2>&1 &
```

选择更高量化版本：

```sh
# 2-bit 甜点版：UD-IQ2_XXS + 64K q8_0（预计总显存 ~12.9 GiB，稳留 2 GiB 余量）
# 如果想冲 T4 最高精度天花板，把 UD-IQ2_XXS 换成 UD-IQ2_XS（预计 ~13.9 GiB）
nohup llama server -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ2_XS \
  --no-mmproj \
  -ngl 99 -fa on \
  -c 65536 -np 1 \
  -ctk q8_0 -ctv q8_0 -ctkd q8_0 -ctvd q8_0 \
  -b 2048 -ub 512 -t 1 -tb 2 --threads-http 2 \
  --cache-ram 1024 \
  --spec-type draft-mtp --spec-draft-n-max 1 \
  --no-reasoning-preserve \
  --min-p 0.01 --presence-penalty 1.5 \
  --alias qwen4-35b \
  --port 9931 -lv 4 >> llama.log 2>&1 &
```

参数说明：

- `-hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ1_S`：在线从 HF 拉取指定仓库 + 指定量化版本 GGUF，自动缓存到本地，同时配套的 mmproj 多模态文件也会自动获取（多模态模型）
- `-fa on`：`--flash-attn on`，开启 Flash Attention，加速 Prefill，同时是 KV 量化的前提条件之一
- `-ctk q8_0`：`--cache-type-k`，KV Cache 里 Key 张量用 q8_0 量化，省显存；Flash Attention 配合 KV 量化才生效
- `-ctv q8_0`：`--cache-type-v`，KV Cache 里 Value 张量用 q8_0 量化
- `--fit on`：自动调整未显式设置的参数（上下文、offload 等），尽量适配设备可用内存，避免 OOM
- `--spec-type draft-mtp`：开启 MTP（Multi-Token Prediction）推测解码，使用模型内置 MTP 头，不需要独立 draft 模型，提升生成速度（模型本身必须带 MTP 头才有效）
- `--spec-draft-n-max 1`：MTP 每一步最多预生成 1 个 draft token，由主模型校验；值越大提速潜力越高、风险也越高
- `--alias qwen4-35b`：给模型起别名，OpenAI 兼容 API 请求时 `model` 字段可以填这个别名，不用写完整仓库名
- `--port 9931`：HTTP 服务监听端口，隧道、客户端请求都对接这个端口
- `-lv 4`：`--log-verbosity 4`，日志级别 4 = debug，输出详细调试信息（0 通用、1 error、2 warning、3 info、4 debug）

![20261211114208](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211114208.png)
![20261211114239](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211114239.png)
![20261211114302](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211114302.png)

![20261210143951](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210143951.png)

```sh
curl http://127.0.0.1:9931/v1/chat/completions \
-H "Content-Type: application/json" \
-d '{
  "model": "qwen4-35b",
  "messages": [{"role": "user", "content": "你好"}],
  "temperature": 0.7,
  "max_tokens": 512,
  "stream": true
}'
```

![20261210144044](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210144044.png)

### 1.5.3. 常用运维命令

```sh
# 查看日志
tail -f llama.log

# 杀掉 llama 进程
ps -ef | grep 'llama' | grep -v grep | awk '{print $2}' | xargs kill
```

---

## 1.6. 安装 Cloudflared

- 在终端里执行

```sh
# Add cloudflare gpg key
sudo mkdir -p --mode=0755 /usr/share/keyrings
curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg >/dev/null

# Add this repo to your apt repositories
echo 'deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main' | sudo tee /etc/apt/sources.list.d/cloudflared.list

# install cloudflared
sudo apt-get update && sudo apt-get install cloudflared
```

验证：`cloudflared --version`

![20261210144210](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261210144210.png)

---

## 1.7. 方案 A：临时快速隧道（Quick Tunnel）

最简单，无需登录，直接获得一个随机 `*.trycloudflare.com` 域名：

```sh
cloudflared tunnel --url http://127.0.0.1:9931
```

```sh
nohup cloudflared tunnel --url http://127.0.0.1:9931 >> cf.log 2>&1 &
```

输出类似：

```txt
https://xxxx-xxxx-xxxx.trycloudflare.com
```

![20261211163734](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211163734.png)

这个地址重启后就会变化，适合临时测试。

### 1.7.1. 常见报错

```txt
quick tunnel provisioning failed with status 429: [10000] Tunnelstore request failed
```

含义：申请匿名快速隧道时，Cloudflare 的隧道资源分配接口返回了 **429 限流**。常见原因：

- 同一出口 IP 短时间内创建过多隧道（Colab 共享出口 IP，很容易触发）；
- 网络代理导致请求被识别为异常。

处理方式：

1. 等几分钟再试，或换个 Colab 运行时；
2. 改用下面的「命名隧道（Named Tunnel）」，稳定性更好。

如果本地服务本身是 HTTPS 自签证书，需要加 `--no-tls-verify`：

```sh
cloudflared tunnel --url https://127.0.0.1:9931 --no-tls-verify
```

---

## 1.8. 方案 B：命名隧道（永久驻留）

在 Cloudflare Dashboard 创建隧道：<https://dash.cloudflare.com/256539e557569f5abd9a664a926da892/tunnels>

![20261211163950](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211163950.png)
![20261211164115](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211164115.png)

创建后复制 Token，在 Colab 里安装为系统服务：

```sh
sudo cloudflared service install <你的隧道Token>
```

> 上面命令里的 Token 请替换成你自己 Dashboard 生成的字符串。**不要把真实 Token 提交到公开仓库**——它等于你隧道的控制凭证。

Token 是一串 base64，包含账户 ID、隧道 ID 和密钥，格式类似：

```txt
eyJhIjoi...base64...daCJ9
```

![20261211164225](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211164225.png)

管理命令：

```sh
# 查看 / 停止 cloudflared 进程
ps -ef | grep 'cloudflared' | grep -v grep

ps -ef | grep 'cloudflared' | grep -v grep | awk '{print $2}' | xargs kill
```

添加路由操作：

![20261211164405](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211164405.png)
![20261211164445](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211164445.png)
![20261211164622](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211164622.png)

`llama` 默认端口是9931，这里就填写 `http://localhost:9931`

![20261211165309](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261211165309.png)

现在我们就可以使用这个域名在浏览器上访问了

- <http://ai.你的主域名>
- <http://ai.baili.cc>

---

## 1.9. 连接本地 Agent

拿到公网地址后，把本地 Agent 的 OpenAI Base URL 指向它：

```txt
Base URL : https://ai.baili.cc/v1
API Key  : 任意非空字符串（llama-server 默认不校验）
Model    : qwen4-35b
```

验证：

```sh
curl https://ai.baili.cc/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen4-35b","messages":[{"role":"user","content":"你好"}]}'
```

能返回 JSON 即表示链路打通。之后 Claude Code、Cline、Continue 等支持自定义 Base URL 的 Agent 都可以直接用。

> 提示：Colab 免费版有空闲回收机制，长时间不用会断开。

---

## 1.10. 模型能力小测

服务搭好后，用三个问题快速验证模型的逻辑、创作和代码能力。

### 1.10.1. 鹈鹕骑自行车

```txt
请制作一个可直接保存为 pelican-bike.html 并离线打开的单文件 HTML，使用内嵌 SVG 绘制鹈鹕骑自行车的 2D 循环动画。画面要能辨认鹈鹕与自行车，并让车轮转动、脚踏和骑行姿态连贯，背景保持简洁。请用原生 HTML、CSS 与 SVG 实现，不引用外部图片、字体或程序库，最后给出完整可运行的 HTML 源码，不省略内容。
```

### 1.10.3. 3D 太阳系模拟器

```txt
使用 Three.js 开发一个交互式 3D 太阳系模拟器。

要求：
1. 创建太阳和八大行星。
2. 每颗行星使用不同颜色、大小和材质。
3. 行星围绕太阳进行轨道运动。
4. 不同行星拥有不同公转速度。
5. 行星可以自转。
6. 显示行星轨道线。
7. 鼠标拖动控制摄像机旋转。
8. 鼠标滚轮控制缩放。
9. 点击行星显示名称、直径、距离和公转周期。
10. 提供暂停、继续、时间加速和减速功能。
11. 提供显示和隐藏行星轨道的开关。
12. 画面具有星空背景和动态光照。

要求：
- 使用真实的 3D 球体。
- 行星不能只是平面图片。
- 所有交互必须可用。
- 使用单文件 HTML。
```

---

## 1.11. 小结

| 方案 | 优点 | 缺点 |
| --- | --- | --- |
| Quick Tunnel | 一条命令、无需配置 | 域名随机、易触发 429、重启失效 |
| Named Tunnel | 固定域名、可常驻 | 需要 Dashboard 配置、Token 需保管 |

整套方案的核心价值在于：**把免费的云端 GPU 变成一个有固定公网入口的 OpenAI 兼容 API**，本地 Agent 无需关心模型跑在哪里。

---

## 1.12. 参考

- Colab：<https://colab.research.google.com/>
- llama.cpp 安装：<https://llama.app/>
- Cloudflare Tunnels：<https://dash.cloudflare.com/>
- 本地部署版 llama.cpp 指南：[/posts/llama-cpp/](/posts/llama-cpp/)

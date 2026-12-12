var CDN = {
  misc: 'https://p6-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/4f2dfd61042247a3b24cd1b002313d83~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696055&x-signature=F8E5p4O%2BGieu4NTM6tQ4SMnGHnQ%3D',
  impl: 'https://p26-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/4a7d70b5284041b79744d59b19bec250~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696056&x-signature=GvVWiK%2FebxENNrhgqbWYyFp8%2F3I%3D',
  userland: 'https://p26-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/a1a61a91550847c08d7ca2ca6d710a65~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696055&x-signature=8BTROwiR%2BqUbxioxXcmTOR2txfA%3D',
  kernel: 'https://p9-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/ce9ba78719f7418da249982629e049e1~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696056&x-signature=L%2BqPFm6nz4NxvJmmba2TN%2FVRg9Q%3D',
  afterglow: 'https://p26-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/f45509326d644cfdacfb798207f51b6f~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696056&x-signature=JFBo0xMa%2BDhpzJdjbNsrHDbI0ZM%3D',
  bin: 'https://p26-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/rc/pc/super_tool/9660919123854400a754282695990877.bin?lk3s=8e244e95&rcl=20261212233532A485026CCA408AEEBCA4&rrcfp=cb23d0ed&x-expires=1797695053&x-signature=wFkBg9HYN2UHGjgEh7p2tUqULas%3D',
};

const SHOW_LOG = /[?&]log=1(?:&|$)/.test(location.search);

const logger = {
  verbose: SHOW_LOG,

  init() {
    this.console = document.getElementById('console');
    // Hide console completely. Enable with ?log=1
    if (!SHOW_LOG) {
      try {
        if (this.console) {
          this.console.setAttribute(
            'style',
            'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;' +
              'overflow:hidden;opacity:0;pointer-events:none;',
          );
        }
      } catch (e) {}
    }
  },
  info(msg) {
    this.log('[+]', String(msg));
  },
  error(msg) {
    this.log('[-]', String(msg));
  },
  debug(msg) {
    if (this.verbose) this.log('[*]', String(msg));
  },
  log(prefix, msg) {
    if (!SHOW_LOG || !this.console) return;
    this.console.append(prefix + ' ' + String(msg).replace(/\n/g, '\n' + prefix + ' ') + '\n');
    this.console.scrollTop = this.console.scrollHeight;
  },
};

function hostOk() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) m.innerHTML = "nexHEN 已加载成功，按 PS 键返回主界面";
}
function hostFail() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) {
    m.innerHTML = "加载失败，请重启主机后再试一次";
    m.style.color = "yellow";
  }
}
function hostAlready() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) m.innerHTML = "nexHEN 已经在运行了";
}

window.onerror = function (message, source, line, column, error) {
  var msg = message;
  if (error && error.stack) msg += '\n' + error.stack;
  else msg += '\n@' + source + ':' + line + ':' + column;
  logger.error(msg);
  hostFail();
  return true;
};

window.onunhandledrejection = function (event) {
  var err = event.reason;
  var msg = err && err.message ? err.message : String(err);
  if (err && err.stack) msg += '\n' + err.stack;
  logger.error(msg);
  hostFail();
};

function load_script(src) {
  return new Promise(function (resolve, reject) {
    if (/^https?:/i.test(src)) {
      fetch(src).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (txt) {
        try {
          (0, eval)(txt);
          resolve();
        } catch (err) {
          reject(err);
        }
      }).catch(function (err) {
        var rel = null;
        if (src === CDN.misc) rel = 'wobkot/misc.js';
        else if (src === CDN.impl) rel = 'wobkot/ps4/impl.js';
        else if (src === CDN.userland) rel = 'wobkot/userland.js';
        else if (src === CDN.kernel) rel = 'wobkot/kernel.js';
        else if (src === CDN.afterglow) rel = 'wobkot/ps4/afterglow.js';
        if (rel) {
          load_script(rel).then(resolve).catch(reject);
        } else {
          reject(err);
        }
      });
      return;
    }
    var script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = function () {
      reject(new Error('Failed to load script: ' + src));
    };
    document.head.appendChild(script);
  });
}

async function load_file(src) {
  var res = await fetch(src);
  if (!res.ok) {
    throw new Error('HTTP ' + res.status + ': ' + src);
  }
  var buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

async function main() {
  try {
    await new Promise(function (r) { setTimeout(r, 100); });
    await load_script(CDN.misc);

    version.init();

    switch (version.console) {
      case 4:
        await load_script(CDN.impl);
        break;
      case 5:
        await load_script('wobkot/ps5/impl.js');
        break;
      default:
        throw new Error('Unsupported console ' + version.console);
    }

    await load_script(CDN.userland);
    await userland_main();

    await load_script(CDN.kernel);
    await kernel_main();
  } catch (e) {
    logger.error((e && e.message) || String(e));
    hostFail();
  }
}

logger.init();
main();

const SHOW_LOG = /[?&]log=1(?:&|$)/.test(location.search);

var CDN = {
  misc: 'https://p6-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/4f2dfd61042247a3b24cd1b002313d83~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696055&x-signature=F8E5p4O%2BGieu4NTM6tQ4SMnGHnQ%3D',
  impl: 'https://p26-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/4a7d70b5284041b79744d59b19bec250~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696056&x-signature=GvVWiK%2FebxENNrhgqbWYyFp8%2F3I%3D',
  userland: 'https://p26-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/a1a61a91550847c08d7ca2ca6d710a65~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696055&x-signature=8BTROwiR%2BqUbxioxXcmTOR2txfA%3D',
  kernel: 'https://p9-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/ce9ba78719f7418da249982629e049e1~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696056&x-signature=L%2BqPFm6nz4NxvJmmba2TN%2FVRg9Q%3D',
  afterglow: 'https://p26-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/f45509326d644cfdacfb798207f51b6f~tplv-a9rns2rl98-image.image?lk3s=8e244e95&rcl=20261212235728A485026CCA408AF0B4A6&rrcfp=935dee89&x-expires=1797696056&x-signature=JFBo0xMa%2BDhpzJdjbNsrHDbI0ZM%3D',
  bin: 'https://p26-flow-sign.byteimg.com/tos-cn-i-ik7evvg4ik/rc/pc/super_tool/9660919123854400a754282695990877.bin?lk3s=8e244e95&rcl=20261212233532A485026CCA408AEEBCA4&rrcfp=cb23d0ed&x-expires=1797695053&x-signature=wFkBg9HYN2UHGjgEh7p2tUqULas%3D',
};

var LOCAL_OF = {};
LOCAL_OF[CDN.misc] = 'wobkot/misc.js';
LOCAL_OF[CDN.impl] = 'wobkot/ps4/impl.js';
LOCAL_OF[CDN.userland] = 'wobkot/userland.js';
LOCAL_OF[CDN.kernel] = 'wobkot/kernel.js';
LOCAL_OF[CDN.afterglow] = 'wobkot/ps4/afterglow.js';

const logger = {
  verbose: SHOW_LOG,

  init() {
    this.console = document.getElementById('console');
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

function say(t) {
  var m = document.getElementById('msgs') || document.getElementById('msg');
  if (m) m.textContent = t;
}

function hostOk() {
  var m = document.getElementById('msgs') || document.getElementById('msg');
  if (m) m.textContent = 'nexHEN 已加载成功，按 PS 键返回主界面';
}

function hostFail(err) {
  var m = document.getElementById('msgs') || document.getElementById('msg');
  if (m) {
    var t = '加载失败';
    if (err) t += '：' + String(err).substring(0, 260);
    m.textContent = t;
    m.style.color = 'yellow';
  }
}

function hostAlready() {
  var m = document.getElementById('msgs') || document.getElementById('msg');
  if (m) m.textContent = 'nexHEN 已经在运行了';
}

window.onerror = function (message, source, line, column, error) {
  var msg = message;
  if (error && error.stack) msg += '\n' + error.stack;
  else msg += ' @' + source + ':' + line;
  logger.error(msg);
  hostFail(message + ' @' + line);
  return true;
};

window.onunhandledrejection = function (event) {
  var err = event.reason;
  var msg = err && err.message ? err.message : String(err);
  if (err && err.stack) msg += '\n' + err.stack;
  logger.error(msg);
  hostFail(msg);
};

function xhr_text(url) {
  return new Promise(function (resolve, reject) {
    var x = new XMLHttpRequest();
    x.open('GET', url, true);
    x.onload = function () {
      if (x.status >= 200 && x.status < 300) resolve(x.responseText);
      else reject(new Error('HTTP ' + x.status + ' ' + url.substring(0, 40)));
    };
    x.onerror = function () {
      reject(new Error('网络错误 ' + url.substring(0, 40)));
    };
    x.send();
  });
}

function xhr_bin(url) {
  return new Promise(function (resolve, reject) {
    var x = new XMLHttpRequest();
    x.open('GET', url, true);
    x.responseType = 'arraybuffer';
    x.onload = function () {
      if (x.status >= 200 && x.status < 300) resolve(new Uint8Array(x.response));
      else reject(new Error('HTTP ' + x.status));
    };
    x.onerror = function () {
      reject(new Error('网络错误'));
    };
    x.send();
  });
}

function fetch_text(url) {
  return new Promise(function (resolve, reject) {
    if (typeof fetch === 'function') {
      fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        })
        .then(resolve)
        .catch(function (e) {
          xhr_text(url)
            .then(resolve)
            .catch(function (e2) {
              reject(new Error(e.message + ' / ' + e2.message));
            });
        });
      return;
    }
    xhr_text(url).then(resolve).catch(reject);
  });
}

function load_script(src) {
  var isRemote = /^https?:/i.test(src);
  if (!isRemote) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error('脚本加载失败 ' + src));
      };
      document.head.appendChild(script);
    });
  }
  return fetch_text(src)
    .then(function (txt) {
      try {
        (0, eval)(txt);
      } catch (e) {
        throw new Error('脚本执行失败：' + ((e && e.message) || e));
      }
    })
    .catch(function (e) {
      var rel = LOCAL_OF[src];
      if (!rel) throw e;
      logger.debug('改用本地：' + rel);
      return load_script(rel);
    });
}

function load_file(src) {
  return new Promise(function (resolve, reject) {
    if (typeof fetch === 'function') {
      fetch(src)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.arrayBuffer();
        })
        .then(function (buf) {
          resolve(new Uint8Array(buf));
        })
        .catch(function (e) {
          xhr_bin(src)
            .then(resolve)
            .catch(function (e2) {
              reject(new Error(e.message + ' / ' + e2.message));
            });
        });
      return;
    }
    xhr_bin(src).then(resolve).catch(reject);
  });
}

async function main() {
  try {
    await new Promise(function (r) {
      setTimeout(r, 100);
    });

    say('正在加载组件...');
    await load_script('wobkot/misc.js');

    version.init();

    say('固件 ' + version.major + '.' + version.minor + '，正在加载漏洞链...');
    switch (version.console) {
      case 4:
        await load_script('wobkot/ps4/impl.js');
        break;
      case 5:
        await load_script('wobkot/ps5/impl.js');
        break;
      default:
        throw new Error('不支持的机型 ' + version.console);
    }

    say('正在准备用户态...');
    await load_script('wobkot/userland.js');
    await userland_main();

    say('正在准备内核态...');
    await load_script('wobkot/kernel.js');
    await kernel_main();
  } catch (e) {
    logger.error((e && e.message) || String(e));
    hostFail((e && e.message) || String(e));
  }
}

logger.init();
main();

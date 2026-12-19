/* ============ worker 侧：在核心库之后拼接执行 ============ */
(function () {
  var core = globalThis.VanityCore;
  var job = null;
  var lastCand = 0;

  self.onmessage = function (ev) {
    var msg = ev.data || {};
    if (msg.type === 'start') {
      core.selfTest().then(function (st) {
        self.postMessage({ type: 'ready', mode: st.mode, ok: st.ok, keyMode: msg.keyMode });
        job = core.createSearch({
          target: msg.target,
          mode: msg.mode,
          keyMode: msg.keyMode,
          conc: msg.conc,
          engine: msg.engine,
          onProgress: function (p) {
            self.postMessage({ type: 'progress', attempts: p.attempts, speed: p.speed });
          },
          onCandidate: function (address) {
            var now = Date.now();
            if (now - lastCand < 200) return;
            lastCand = now;
            self.postMessage({ type: 'candidate', address: address });
          }
        });
        job.done.then(function (res) {
          if (res) self.postMessage({ type: 'found', result: res });
          else self.postMessage({ type: 'stopped', attempts: job.attempts });
        });
      }, function (err) {
        self.postMessage({ type: 'fatal', message: String(err && err.message || err) });
      });
    } else if (msg.type === 'stop') {
      if (job) job.stop();
    }
  };
})();

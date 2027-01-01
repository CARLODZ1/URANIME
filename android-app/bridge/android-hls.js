// HLS playback support for Android WebView
const { nativeFetch } = require('./native-fetch.js');

function install() {
  if (typeof Hls === 'undefined') return;
  const orig = Hls.DefaultConfig ? Hls.DefaultConfig.loader : null;
  // Override loader to use nativeFetch for CORS-free requests
  class NativeLoader extends (Hls.DefaultConfig && Hls.DefaultConfig.loader || Object) {
    load(context, config, callbacks) {
      const url = context.url;
      nativeFetch(url, { headers: context.headers || {} })
        .then(async (r) => {
          const data = await r.arrayBuffer();
          callbacks.onSuccess({ url: r.url, data }, { trequest: performance.now(), tfirst: performance.now(), tload: performance.now() }, context);
        })
        .catch((e) => callbacks.onError({ code: 0, text: String(e) }, context, null));
    }
  }
  if (Hls.DefaultConfig) Hls.DefaultConfig.loader = NativeLoader;
}

module.exports = { install };

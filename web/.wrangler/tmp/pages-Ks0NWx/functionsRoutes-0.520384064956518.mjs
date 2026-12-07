import { onRequestGet as __api_auth_options_ts_onRequestGet } from "/Users/e075/Documents/Programming/gst-recon-agent/web/functions/api/auth/options.ts"

export const routes = [
    {
      routePath: "/api/auth/options",
      mountPath: "/api/auth",
      method: "GET",
      middlewares: [],
      modules: [__api_auth_options_ts_onRequestGet],
    },
  ]
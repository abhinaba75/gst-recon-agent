export async function onRequestGet() {
  const body = {
    ok: true,
    login_mode: "demo",
    password: true,
    signup_open: true,
    account_store: "demo",
    accounts: 0,
    demo: true,
    demo_email: "demo@recon-agent.in",
    demo_password: "demo-88d",
    providers: [],
    clerk: {
      configured: true,
      publishable_key: "pk_test_ZmxleGlibGUtc2N1bHBpbi03ODI0LmNsZXJrLmFjY291bnRzLmRldiQ",
      issuer: "https://flexible-sculpin-7824.clerk.accounts.dev",
      allowed_origins: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://gst.e075.com",
        "https://gst-recon-agent.pages.dev",
        "http://localhost:3000",
        "http://localhost:8000",
        "http://localhost:8501",
        "https://8501-ccbd7e9f-cbc6-4069-be86-33d575e71b4e.daytonaproxy01.net"
      ],
      missing: [],
      docs: "https://dashboard.clerk.com/last-active?path=api-keys"
    }
  };

  return new Response(JSON.stringify(body), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*"
    }
  });
}

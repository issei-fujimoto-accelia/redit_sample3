// web の Worker の入口。認証と転送は 012 で足す。
export default {
  fetch: () => new Response(null, { status: 404 }),
} satisfies ExportedHandler;

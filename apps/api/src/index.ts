// api の Worker の入口。ルートは 011 以降で足す。
export default {
  fetch: () => new Response(null, { status: 404 }),
} satisfies ExportedHandler;

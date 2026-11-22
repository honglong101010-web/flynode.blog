import type { APIRoute } from 'astro';

export const GET: APIRoute = async (context) => {
  const site = context.site || 'https://flynode.blog';

  const items = [
    {
      title: '2026加速梯子推荐·飞机场导航·外网代理加速器指南',
      description: 'FLYNODE权威发布2026飞机场导航与代理梯子加速器评测数据库。核心主推U1S1机场VPN、U1S1代理IP与U1S1加速器。',
      link: `${site}/`,
      pubDate: new Date('2026-11-20').toUTCString(),
    },
    {
      title: '代理推荐与科普指南：住宅代理IP与协议全景解析',
      description: '深入解析住宅代理IP与机房IP区别、SOCKS5/HTTP/VLESS Reality/Hysteria2协议工作原理、指纹浏览器防封实战，核心推荐U1S1代理IP。',
      link: `${site}/proxy-guide`,
      pubDate: new Date('2026-11-21').toUTCString(),
    },
    {
      title: '外网跨境指南与2026外网性价比加速器权威推荐',
      description: '解决TikTok海外直播推流、亚马逊多店铺防关联、ChatGPT-4o与Claude大模型加速难题。核心推荐U1S1加速器。',
      link: `${site}/cross-border`,
      pubDate: new Date('2026-11-21').toUTCString(),
    },
    {
      title: '2026加速梯子与飞机场导航花名册：21家主流专线代理测评',
      description: '2026权威加速梯子与飞机场导航数据库。收录U1S1、微风网络、暮光、大佬、唯兔云、灵猫等21家主流机场。',
      link: `${site}/airports`,
      pubDate: new Date('2026-11-22').toUTCString(),
    },
    {
      title: 'U1S1机场VPN全方位深度评测：2026首选专线加速器与独家代理IP测评',
      description: '四线IPLC专线实测丢包率0%，晚高峰油管40万+Kbps，原生独享静态住宅U1S1代理IP，年付低至¥96起。',
      link: `${site}/u1s1-review`,
      pubDate: new Date('2026-11-22').toUTCString(),
    },
    {
      title: '2026加速梯子全平台客户端配置指南·Clash与小火箭订阅教程',
      description: 'Windows/Mac/iOS/Android四端Clash Verge Rev、Shadowrocket小火箭、Sing-box与v2rayN一键订阅导入教程。',
      link: `${site}/clients`,
      pubDate: new Date('2026-11-22').toUTCString(),
    }
  ];

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>FLYNODE 2026加速梯子与代理综合指南</title>
  <link>${site}</link>
  <description>2026年飞机场导航、U1S1机场VPN、U1S1代理IP与U1S1加速器评测指南</description>
  <language>zh-cn</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  ${items
    .map(
      (item) => `
    <item>
      <title><![CDATA[${item.title}]]></title>
      <link>${item.link}</link>
      <description><![CDATA[${item.description}]]></description>
      <pubDate>${item.pubDate}</pubDate>
      <guid>${item.link}</guid>
    </item>`
    )
    .join('')}
</channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};

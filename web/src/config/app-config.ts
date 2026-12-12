import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "雷神",
  version: packageJson.version,
  copyright: `© ${currentYear}, 雷神 · LEISHEN.`,
  meta: {
    title: "雷神 · LEISHEN — 自主渗透测试智能体",
    description: "本地优先的授权渗透测试与漏洞挖掘控制台，资产梳理、证据链、规则 / 裁判 / 人工三层防护。",
  },
};

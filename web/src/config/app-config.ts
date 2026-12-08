import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "雷神",
  version: packageJson.version,
  copyright: `© ${currentYear}, 雷神 · LEISHEN.`,
  meta: {
    title: "雷神 · LEISHEN — 自主 CTF 解题智能体",
    description: "本地优先的 CTF 自主解题与授权安全验证控制台，规则、裁判、人工三层防护。",
  },
};

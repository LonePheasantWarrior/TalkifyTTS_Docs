import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/**
 * 静态导出，供 GitHub Pages 等纯静态托管使用。
 * 部署到项目页（如 https://<user>.github.io/<repo>/）时设置 NEXT_PUBLIC_BASE_PATH=/<repo>。
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  ...(basePath ? { basePath } : {}),
};

export default withMDX(config);

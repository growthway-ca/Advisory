# growthway.ca (Netlify site creative-torrone-d0aeb2)

There is no build: this folder is the whole site. A deploy replaces every file, so always deploy the full folder
(index.html, og-growthway.png, robots.txt, sitemap.xml, _redirects).

`_redirects` proxies /projects/* and /_next/* to the project library, a Next.js app on Vercel
(growthway-ca/growthway-platform, production branch main). New projects go live by merging to that repo's main;
growthway.ca itself doesn't need a redeploy.

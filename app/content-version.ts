export type ContentVersion = string | number;

export function withContentVersion(url: string, version?: ContentVersion) {
  if (version === undefined || version === "" || /^(?:data:|blob:|#)/i.test(url)) return url;
  const [pathname, hash = ""] = url.split("#", 2);
  if (!pathname.startsWith("/game/") || /[?&]v=/.test(pathname)) return url;
  return `${pathname}${pathname.includes("?") ? "&" : "?"}v=${encodeURIComponent(String(version))}${hash ? `#${hash}` : ""}`;
}

export function withBuilderAssetVersion(url: string, version?: ContentVersion) {
  if (version === undefined || version === "" || !url.startsWith("/game/")) return url;
  const parsed = new URL(url, "http://localhost");
  parsed.searchParams.set("v", String(version));
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function versionCssContent(css: string, version?: ContentVersion) {
  if (version === undefined || version === "") return css;
  return css
    .replace(/url\(\s*(["']?)(.*?)\1\s*\)/gi, (match, quote: string, url: string) => {
      const updated = withContentVersion(url, version);
      return updated === url ? match : `url(${quote}${updated}${quote})`;
    })
    .replace(/(@import\s+)(["'])([^"']+)\2/gi, (match, prefix: string, quote: string, url: string) => {
      const updated = withContentVersion(url, version);
      return updated === url ? match : `${prefix}${quote}${updated}${quote}`;
    });
}

export function versionMarkupContent(root: ParentNode, version?: ContentVersion) {
  if (version === undefined || version === "") return;
  root.querySelectorAll<HTMLElement>("[src], [srcset], [poster], link[href], image[href], use[href], [style], style").forEach((element) => {
    for (const attribute of ["src", "poster", "href"] as const) {
      const value = element.getAttribute(attribute);
      if (value) element.setAttribute(attribute, withContentVersion(value, version));
    }
    const sourceSet = element.getAttribute("srcset");
    if (sourceSet) element.setAttribute("srcset", sourceSet.replace(/(^|,\s*)(\/game\/[^\s,]+)/g, (match, separator: string, url: string) => `${separator}${withContentVersion(url, version)}`));
    const styleAttribute = element.getAttribute("style");
    if (styleAttribute) element.setAttribute("style", versionCssContent(styleAttribute, version));
    if (element.tagName === "STYLE") element.textContent = versionCssContent(element.textContent ?? "", version);
  });
}

export function versionMarkupSource(markup: string, version?: ContentVersion) {
  if (version === undefined || version === "") return markup;
  const template = document.createElement("template");
  template.innerHTML = markup;
  versionMarkupContent(template.content, version);
  return template.innerHTML;
}

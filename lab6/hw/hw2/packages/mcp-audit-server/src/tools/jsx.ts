import ts from 'typescript';

export function jsxTags(file: string, source: string) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true,
    /\.tsx$/i.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.JSX);
  const tags: Array<{
    id: string; tag: string; start: number; end?: number;
    label?: string; boundLabel: boolean; hasSpread: boolean;
  }> = [];

  function visit(node: ts.Node) {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName)) {
      const properties = node.attributes.properties;
      const attrs = properties.filter(ts.isJsxAttribute);
      function attribute(name: string) {
        return attrs.find((attr) => attr.name.getText(tree) === name);
      }
      function literal(name: string) {
        const initializer = attribute(name)?.initializer;
        return initializer && ts.isStringLiteral(initializer) ? initializer.text : undefined;
      }
      const id = literal('id');
      if (id) {
        const closing = ts.isJsxOpeningElement(node) && ts.isJsxElement(node.parent) ? node.parent.closingElement : undefined;
        tags.push({
          id, tag: node.tagName.text, start: node.tagName.getStart(tree),
          end: closing?.tagName.getStart(tree), label: literal('data-qa-label')?.trim(),
          boundLabel: Boolean(attribute('aria-label') || attribute('aria-labelledby')),
          hasSpread: properties.some(ts.isJsxSpreadAttribute),
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return tags;
}

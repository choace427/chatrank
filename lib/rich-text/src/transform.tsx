import Markdoc, { RenderableTreeNode } from '@markdoc/markdoc';
import cx from "clsx";

export const transform = (input: string, size?: 'xl'): RenderableTreeNode => {
  const ast = Markdoc.parse(input);
  const content = Markdoc.transform(ast, {
    tags: {
      templateItem: {
        render: 'TemplateItem',
        children: ['inline'],
        inline: true,
      },
    },
    nodes: {
      heading: {
        children: ['inline'],
        attributes: {
          id: { type: String },
          level: { type: Number, required: true, default: 1 }
        },
        transform(node, config) {
          const attributes = node.transformAttributes(config);
          const children = node.transformChildren(config);

          const sizeLookup = size !== 'xl' ? node.attributes['level'] + 2 : node.attributes['level']
      
          const className = cx({
            'text-4xl font-bold mb-2 :not(:first-child):mt-8': sizeLookup === 1,
            'text-3xl font-bold mb-2 :not(:first-child):mt-7': sizeLookup === 2,
            'text-2xl font-bold mb-2 :not(:first-child):mt-6': sizeLookup === 3,
            'text-xl font-bold mb-2 :not(:first-child):mt-5': sizeLookup === 4,
            'text-lg font-bold mb-2 :not(:first-child):mt-4': sizeLookup === 5,
            'text-base font-bold mb-2 :not(:first-child):mt-3': sizeLookup > 5,
          });
      
          return new Markdoc.Tag(
            `h${node.attributes['level']}`,
            { ...attributes, class: className },
            children
          );
        }
      },
      paragraph: {
        children: ['inline'],
        attributes: {
          id: { type: String },
        },
        transform(node, config) {
          const attributes = node.transformAttributes(config);
          const children = node.transformChildren(config);
      
          const className = cx("text-base mb-2 max-lg:text-justify");
      
          return new Markdoc.Tag(
            `p`,
            { ...attributes, class: className },
            children
          );
        }
      },
      fence: {
        children: ['inline'],
        attributes: {
          id: { type: String },
        },
        transform(node, config) {
          if (node?.attributes?.content?.includes?.('Example of the problematic')) {
            console.log(node, config);
          }
          const attributes = node.transformAttributes(config);
          const children = node.transformChildren(config);
      
          const className = cx("block p-2 mb-2 text-green-400 bg-sky-950 rounded-md whitespace-pre-wrap");
      
          return new Markdoc.Tag(
            `code`,
            { ...attributes, class: className },
            children
          );
        }
      },
      link: {
        children: ['inline'],
        attributes: {
          href: { type: String, required: true },
          title: { type: String },
        },
        transform(node, config) {
          const attributes = node.transformAttributes(config);
          const children = node.transformChildren(config);
          
          const className = cx("text-orange-500 underline hover:text-orange-600 transition-colors duration-200");
          
          return new Markdoc.Tag(
            'a',
            { ...attributes, class: className },
            children
          );
        }
      },
      image: {
        attributes: {
          src: { type: String, required: true },
          alt: { type: String },
          title: { type: String },
        },
        transform(node, config) {
          const attributes = node.transformAttributes(config);
          
          const className = cx("rounded-md border border-gray-200");
          
          return new Markdoc.Tag(
            'img',
            { ...attributes, class: className }
          );
        }
      },
    },
  });
  return content;
}

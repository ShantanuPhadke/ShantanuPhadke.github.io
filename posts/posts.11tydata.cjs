module.exports = {
  layout: 'layouts/article.njk',
  draft: true,
  eleventyComputed: {
    permalink: data => data.draft === false ? `/writing/${data.page.fileSlug}/index.html` : false,
    eleventyExcludeFromCollections: data => data.draft !== false
  }
};

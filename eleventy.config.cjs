module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy('assets');
  eleventyConfig.addPassthroughCopy('profile-photo.jpeg');
  eleventyConfig.addPassthroughCopy('Shantanu_Phadke_Resume_2026.pdf');
  eleventyConfig.addPassthroughCopy('CNAME');
  eleventyConfig.ignores.add('README.md');
  eleventyConfig.ignores.add('scripts/**');
  eleventyConfig.addCollection('posts', collection => collection
    .getFilteredByGlob('./posts/*.md')
    .filter(post => post.data.draft === false)
    .sort((a, b) => b.date - a.date));
  eleventyConfig.addFilter('readableDate', date => new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(date)));
  eleventyConfig.addFilter('isoDate', date => new Date(date).toISOString().slice(0, 10));
  eleventyConfig.addFilter('latest', posts => posts.slice(0, 3));
  return {
    dir: { input: '.', includes: '_includes', data: '_data', output: '_site' },
    templateFormats: ['html', 'njk', 'md'],
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: false
  };
};

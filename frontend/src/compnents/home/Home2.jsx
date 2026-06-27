import React from 'react';

const topics = [
  {
    name: 'ADHD',
    image: 'https://img.freepik.com/premium-vector/adhd-attention-disorder-prevent-adhd-vector-stock-illustration_100456-10568.jpg',
    link: 'https://applications.emro.who.int/docs/EMRPUB_leaflet_2019_mnh_214_en.pdf',
  },
  {
    name: 'Depression',
    image: 'https://st4.depositphotos.com/23877174/25249/v/450/depositphotos_252490948-stock-illustration-depression-icon-vector-from-human.jpg',
    link: 'https://www.who.int/news-room/fact-sheets/detail/depression',
  },
  {
    name: 'Bipolar Disorder',
    image: 'https://i0.wp.com/www.additudemag.com/wp-content/uploads/2021/07/GettyImages-1250310797.jpg',
    link: 'https://applications.emro.who.int/docs/EMRPUB_leaflet_2019_mnh_216_en.pdf',
  },
  {
    name: 'PTSD',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIB4hzxb2gqZY1oD5Key0bryI_xkC_0IUY3LObg_y2Hg&s',
    link: 'https://applications.emro.who.int/docs/WHOEMMNH235E-eng.pdf?ua=1',
  },
  {
    name: 'Schizophrenia',
    image: 'https://i0.wp.com/mindsitenews.org/wp-content/uploads/2023/09/shutterstock_1519533587-schizophrenia.jpeg?resize=780%2C780&ssl=1',
    link: 'https://www.who.int/news-room/fact-sheets/detail/schizophrenia',
  },
  {
    name: 'Anxiety',
    image: 'https://static01.nyt.com/images/2022/01/19/well/19good-anxiety/19good-anxiety-mediumSquareAt3X-v3.jpg',
    link: 'https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders',
  },
  {
    name: 'Eating Disorder',
    image: 'https://zinc.ca/wp-content/uploads/2023/04/zinc-eating-disorders.jpg',
    link: 'https://www.nimh.nih.gov/health/statistics/eating-disorders',
  },
  {
    name: 'Paranoia',
    image: 'https://etimg.etb2bimg.com/photo/99479867.cms',
    link: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6420131/',
  },
];

const Home2 = () => {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Mental Health Topics</h2>
          <p className="mt-3 text-base text-slate-300 sm:text-lg">
            Explore trusted resources and learn about common mental health conditions.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((topic) => (
            <article
              key={topic.name}
              className="group rounded-2xl border border-slate-700 bg-slate-900/70 p-5 shadow-lg transition hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-cyan-900/30"
            >
              <img className="h-36 w-full rounded-xl object-cover" src={topic.image} alt={topic.name} />
              <h3 className="mt-4 text-lg font-semibold text-white">{topic.name}</h3>
              <a
                className="mt-3 inline-flex items-center text-sm font-semibold text-cyan-300 transition group-hover:text-cyan-200"
                href={topic.link}
                target="_blank"
                rel="noreferrer"
              >
                Read More
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Home2;

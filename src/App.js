import React, { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useParams } from 'react-router-dom';

const categories = ['general', 'sports', 'business', 'entertainment', 'health', 'world', 'technology', 'science', 'nation'];
const languages = { en: 'English', hi: 'Hindi', gu: 'Gujarati', mr: 'Marathi', ta: 'Tamil', te: 'Telugu', bn: 'Bengali', ml: 'Malayalam', fr: 'French', es: 'Spanish' };
const titleCase = value => value.charAt(0).toUpperCase() + value.slice(1);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const articleId = article => article.url || article.title;

function Article({ article, saved, toggle }) {
  const id = articleId(article);
  const date = article.publishedAt ? new Date(article.publishedAt) : null;
  return <div className="col"><article className="card h-100 shadow-sm">
    {article.image && <img className="card-img-top object-fit-cover" style={{height:200}} src={article.image} alt="" loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }} />}
    <div className="card-body d-flex flex-column">
      <div className="small text-body-secondary mb-2">{article.source?.name}{date && !isNaN(date) && ` • ${date.toLocaleDateString()}`}</div>
      <h2 className="h5 card-title">{article.title}</h2>
      {article.description && <p className="card-text">{article.description}</p>}
      <div className="mt-auto d-flex gap-2 align-items-center">
        {article.url && <a className="btn btn-primary btn-sm" href={article.url} target="_blank" rel="noreferrer">Read more ↗</a>}
        <button type="button" className={'btn btn-sm ' + (saved ? 'btn-warning' : 'btn-outline-secondary')} aria-pressed={saved} onClick={() => toggle(article)}>{saved ? '★ Saved' : '☆ Bookmark'}</button>
      </div>
    </div>
  </article></div>;
}

function Feed({ bookmarks, toggle, language, country, refresh }) {
  const { category } = useParams();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const valid = categories.includes(category);
  const isBookmarks = category === 'bookmarks';
  useEffect(() => { setSearch(''); setQuery(''); }, [category]);
  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    setLoading(true); setError(''); setArticles([]);
    const key = process.env.REACT_APP_GNEWS_KEY;
    if (!key) { setError('Missing GNews API key. Add REACT_APP_GNEWS_KEY to the .env file and restart the app.'); setLoading(false); return; }
    const params = new URLSearchParams({ lang: language, max: '10', apikey: key });
    if (query) params.set('q', query);
    else params.set('category', category);
    if (country) params.set('country', country);
    fetch(`https://gnews.io/api/v4/${query ? 'search' : 'top-headlines'}?${params}`, { signal: controller.signal })
      .then(async response => { const data = await response.json(); if (!response.ok || data.errors) throw new Error((Array.isArray(data.errors) ? data.errors.join(', ') : data.errors) || data.message || 'Unable to load news.'); return data; })
      .then(data => setArticles(data.articles || []))
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [category, language, country, query, refresh, valid]);
  if (!valid && !isBookmarks) return <Navigate to="/general" replace />;
  const visible = isBookmarks ? bookmarks.filter(a => !query || `${a.title} ${a.description || ''} ${a.source?.name || ''}`.toLowerCase().includes(query.toLowerCase())) : articles;
  return <main className="container py-4 py-md-5">
    <h1 className="text-center mb-4">{isBookmarks ? 'My Bookmarks' : `${titleCase(category)} News`}</h1>
    <form className="d-flex gap-2 mx-auto mb-4" style={{maxWidth:650}} onSubmit={e => { e.preventDefault(); setQuery(search.trim()); }}>
      <input className="form-control" type="search" aria-label="Search news" placeholder={isBookmarks ? 'Search saved articles' : 'Search news by keyword...'} value={search} onChange={e => setSearch(e.target.value)} />
      <button className="btn btn-primary" type="submit">Search</button>
      {query && <button className="btn btn-outline-secondary" type="button" onClick={() => { setSearch(''); setQuery(''); }}>Clear</button>}
    </form>
    {!isBookmarks && <p className="small text-body-secondary text-center">{query ? `Search results for “${query}”` : 'Latest headlines'} · {languages[language]}</p>}
    {loading && <div className="text-center py-5" role="status"><div className="spinner-border text-primary"/><p>Loading news...</p></div>}
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    {!loading && !error && !visible.length && <p className="text-center text-body-secondary py-4">{isBookmarks && !query ? 'No bookmarks yet. Save an article to see it here.' : 'No articles found. Try another search, language, or country.'}</p>}
    {!loading && !error && <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">{visible.map(a => <Article key={articleId(a)} article={a} saved={bookmarks.some(b => articleId(b) === articleId(a))} toggle={toggle} />)}</div>}
  </main>;
}

export default function App() {
  const [theme, setTheme] = useState(() => read('news-theme', 'light'));
  const [bookmarks, setBookmarks] = useState(() => read('news-bookmarks', []));
  const [language, setLanguage] = useState(() => read('news-language', 'en'));
  const [country, setCountry] = useState(() => read('news-country', ''));
  const [refresh, setRefresh] = useState(0);
  useEffect(() => { document.documentElement.setAttribute('data-bs-theme', theme); save('news-theme', theme); }, [theme]);
  useEffect(() => save('news-bookmarks', bookmarks), [bookmarks]);
  useEffect(() => save('news-language', language), [language]);
  useEffect(() => save('news-country', country), [country]);
  const toggle = article => setBookmarks(old => old.some(a => articleId(a) === articleId(article)) ? old.filter(a => articleId(a) !== articleId(article)) : [...old, article]);
  return <BrowserRouter><div className="min-vh-100 bg-body text-body">
    <header className="bg-primary text-white text-center py-3"><h1 className="h2 m-0 fw-bold">NewsSprint</h1><small>Your daily news in one place</small></header>
    <nav className="navbar navbar-expand-lg bg-body-tertiary border-bottom" aria-label="Main navigation"><div className="container-fluid">
      <Link className="navbar-brand fw-bold" to="/general">Home</Link>
      <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#newsNav" aria-label="Toggle navigation"><span className="navbar-toggler-icon" /></button>
      <div className="collapse navbar-collapse" id="newsNav"><div className="navbar-nav me-auto">{categories.map(c => <Link className="nav-link" key={c} to={'/' + c}>{titleCase(c)}</Link>)}<Link className="nav-link" to="/bookmarks">★ Bookmarks ({bookmarks.length})</Link></div>
      <div className="d-flex flex-wrap gap-2 py-2">
        <select className="form-select form-select-sm w-auto" aria-label="News language" value={language} onChange={e => setLanguage(e.target.value)}>{Object.entries(languages).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select>
        <select className="form-select form-select-sm w-auto" aria-label="News country" value={country} onChange={e => setCountry(e.target.value)}><option value="">Worldwide</option><option value="in">India</option><option value="us">USA</option><option value="gb">UK</option><option value="ca">Canada</option><option value="au">Australia</option></select>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? '☾ Dark' : '☀ Light'}</button>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => setRefresh(n => n + 1)}>Refresh</button>
      </div></div></div></nav>
    <Routes><Route path="/" element={<Navigate to="/general" replace />} /><Route path="/:category" element={<Feed bookmarks={bookmarks} toggle={toggle} language={language} country={country} refresh={refresh} />} /></Routes>
    <footer className="text-center border-top py-3 text-body-secondary small">NewsSprint · Powered by GNews</footer>
  </div></BrowserRouter>;
}

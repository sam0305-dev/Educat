import fetch from 'node-fetch';
export const searchYouTube = async (req, res) => {
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) return res.status(400).json({ message: 'YOUTUBE_API_KEY not set' });
    const q = req.query.q || '';
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('maxResults', '10');
    url.searchParams.set('q', q);
    url.searchParams.set('type', 'video');
    url.searchParams.set('key', apiKey);

    const resp = await fetch(url.toString());
    const json = await resp.json();
    if (!resp.ok) return res.status(400).json(json);
    const results = (json.items || []).map((it) => ({
      id: it.id?.videoId,
      title: it.snippet?.title,
      channel: it.snippet?.channelTitle,
      thumbnail: it.snippet?.thumbnails?.medium?.url
    }));
    res.json({ results });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};



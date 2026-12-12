const icons: Record<string, string> = {
  '/': 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  '/learn': 'M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v15',
  '/read':
    'M9 17V6l11-3v11M9 10l11-3M9 17a3.5 2.8 0 1 1-7 1 3.5 2.8 0 1 1 7-1m11-3a3.5 2.8 0 1 1-7 1 3.5 2.8 0 1 1 7-1',
  '/play': 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M9 4v16m6-16v16M8 4v9h2V4m4 0v9h2V4',
  '/pieces':
    'M14 2H6a2 2 0 0 0-2 2v16q0 2 2 2h12q2 0 2-2V8zm0 0v6h6m-7 8v-6l3 1m-3 5a2.4 1.9 0 1 1-4.8 0 2.4 1.9 0 1 1 4.8 0',
  '/progress': 'M4 20v-6m5 6V9m6 11V5m5 15V2',
  '/ear': 'M3 15v-3a9 9 0 1 1 18 0v3M3 14q0-2 2-2h3v8H5q-2 0-2-2zm18 0q0-2-2-2h-3v8h3q2 0 2-2z',
  '/harmony': 'M2 12h3m2-4v8m5-13v18m5-15v12m4-8v4',
  '/scales': 'M2 19h5v-5h5V9h5V4h5',
  '/assignments': 'M8 5H5v17h14V5h-3M8 3h8v4H8zm0 11 3 3 5-6',
  '/metronome': 'M18 11l2.5 10h-17L8 3h7l.8 3M11 17l10-13m-5 3 4 3',
  '/settings':
    'M9 4l1-2h4l1 2 2 1 2-.2 2 3.5-1 2V14l1 2-2 3.5-2-.5-2 1-1 2h-4l-1-2-2-1-2 .5L3 16l1-2v-3.7l-1-2 2-3.5L7 5zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  all: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
};

export function NavIcon({ path }: { path: string }) {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={icons[path]} />
    </svg>
  );
}

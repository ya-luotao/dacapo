export type Look = 'bow' | 'daisy' | 'scarf' | 'beret' | 'glasses' | 'crown';

/** The same little drawings on the shelf and on Ruby, centred on their attachment point. */
export function Accessory({ look }: { look: Look }) {
  return (
    <g
      data-look={look}
      stroke="#271e1a"
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeWidth="3"
    >
      {look === 'bow' && (
        <g fill="#e71f43">
          <path d="M0-5Q-37-32-35-13L-34 14Q-33 30 0 6Q37 31 35 12L34-15Q33-30 0-5Z" />
          <path d="M-19-4L-5 1M6 1L20-5" stroke="#8c1525" />
          <rect x="-8" y="-10" width="16" height="21" rx="6" fill="#ff5263" />
        </g>
      )}
      {look === 'daisy' && (
        <g fill="#fff8e1">
          <path d="M-7 15Q-35 22-37 1Q-10-5-7 15M-7 15Q-20 31-34 24Q-26 10-7 15" fill="#6db18a" />
          <path d="M0-13C0-35 26-31 15-10C34-22 41 4 18 4C40 14 21 33 10 14C15 37-12 33-5 12C-23 28-35 5-14 0C-35-7-17-29 0-13Z" />
          <circle cx="2" cy="0" r="10" fill="#ffc643" />
          <circle cx="-1" cy="-3" r="2.5" fill="#fff" stroke="none" />
        </g>
      )}
      {look === 'scarf' && (
        <g fill="#55b9a8">
          <path d="M-20-3Q-21 11-37 17L-26 31Q-6 25-4 3M-21 3Q-20 19-9 32L6 25L-4-1" />
          <path d="M-29 14l8 10m9 0l12-6" stroke="#fff2bc" strokeWidth="5" />
          <path d="M-30-17Q-3-8 28-18Q36-10 30-3Q34 5 27 9Q5 16-27 7Q-35 5-32-5Q-37-10-30-17Z" />
          <path d="M-32-5Q-15 4 14 0M30-3L23 0" stroke="#185c56" fill="none" />
        </g>
      )}
      {look === 'beret' && (
        <g fill="#eb4355">
          <path d="M-4-12L-7-23Q-6-28-1-26L4-14" />
          <path d="M-28 8L-27 17Q0 12 28 18L29 6" fill="#af243d" />
          <path d="M-25 12C-52 9-31-19 1-18C36-19 51 12 25 12Q0 7-25 12Z" />
          <path d="M-24-3Q-18-10-8-11" fill="none" stroke="#ffada6" strokeWidth="4" />
          <path d="M15-4l2 5 5 1-5 2-2 5-2-5-5-2 5-1Z" fill="#ffdc70" stroke="none" />
        </g>
      )}
      {look === 'glasses' && (
        <g strokeWidth="4" fill="#a093f1" fillOpacity=".26">
          <path d="M-40-5h6M-4 0q4-5 8 0M34-5h6" fill="none" />
          <circle cx="-19" r="15" />
          <circle cx="19" r="15" />
          <path d="M-29 0l9-10M9 0l9-10" stroke="#fff" strokeWidth="3" />
        </g>
      )}
      {look === 'crown' && (
        <g fill="#ffc441">
          <path d="M-25 21L-33-17L-13-4L0-24L14-4L33-17L25 21Q0 17-25 21Z" />
          <path d="M-25 14Q0 9 25 14" fill="none" />
          <path d="M0-7L6 1L0 8L-6 1Z" fill="#fd5364" />
          <circle cy="-24" r="5" />
          <circle cx="-33" cy="-17" r="5" />
          <circle cx="33" cy="-17" r="5" />
        </g>
      )}
    </g>
  );
}

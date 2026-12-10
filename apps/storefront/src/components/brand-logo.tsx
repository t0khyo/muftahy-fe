export interface BrandLogoMarkProps {
  id?: string
  className?: string
  idPrefix?: string
}

export function BrandLogoMark({
  id,
  className = 'h-6 w-auto',
  idPrefix = 'brand-logo',
}: BrandLogoMarkProps) {
  return (
    <svg
      id={id ?? idPrefix}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 362.976 390.619"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <g>
        <polygon
          points="270.136,54.629 270.136,144.933 240.765,162.653 240.765,151.886 227.028,143.407 246.11,131.58 246.11,67.569 181.113,27.76 116.249,67.117 116.249,86.719 92.784,86.718 92.82,54.155 181.121,0"
          fill="#009245"
        />
        <polygon
          points="146.135,92.002 166.188,124.511 146.083,136.883 132.72,115.853 68.215,115.775 28.008,180.221 67.659,244.505 132.88,244.618 141.677,230.659 161.697,242.985 146.237,267.735 54.662,267.784 0,180.207 55.111,92.001"
          fill="#ed1c24"
        />
        <polygon
          points="221.445,230.358 230.129,244.098 294.764,244.231 334.959,179.74 295.264,115.506 275.466,115.506 275.466,92.241 280.374,92.244 280.994,92.135 308.271,92.137 362.976,179.718 307.806,267.95 216.784,268.013 201.303,242.936"
          fill="#f7931e"
        />
        <polygon
          points="240.78,115.383 230.036,115.383 216.501,136.911 196.49,124.56 216.695,92.279 240.78,92.229"
          fill="#f7931e"
        />
        <polygon
          points="116.139,131.735 135.261,143.543 122.226,151.566 122.226,163.004 92.795,145.026 92.795,121.087 116.207,121.116"
          fill="#009245"
        />
        <path
          d="M167.361 240.253 L127.555 215.745 L127.555 154.504 L181.316 121.419 L235.435 154.82 L235.435 215.379 L195.645 240.226 L195.645 286.191 L231.422 286.331 L231.422 314.565 L195.636 314.565 L195.636 361.515 L231.574 361.515 L231.574 390.544 L167.491 390.619 L167.491 341.033 L131.51 341.033 L131.401 312.393 L167.58 312.393 Z M181.214 154.769 L156.501 170.111 L156.16 199.252 L181.366 214.61 L206.375 199.474 L206.544 169.968 Z"
          fill="#0071bc"
        />
      </g>
    </svg>
  )
}

export interface BrandHorizontalLogoProps {
  lang?: string
  alt?: string
  className?: string
}

export function BrandHorizontalLogo({
  lang = 'en',
  alt = '',
  className = 'h-8 w-auto shrink-0',
}: BrandHorizontalLogoProps) {
  const isAr = lang === 'ar'
  return (
    <img
      src={isAr ? '/logo-horizontal-rtl.svg' : '/logo-horizontal-ltr.svg'}
      alt={alt}
      width={isAr ? 830 : 1102}
      height={391}
      className={className}
    />
  )
}

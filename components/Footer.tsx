import { pageConfig } from '@/uptime.config'

export default function Footer() {
  const defaultFooter =
    '<p>基于 <a href="https://github.com/lyc8503/UptimeFlare" target="_blank" rel="noreferrer">UptimeFlare</a>（<a href="https://github.com/lyc8503" target="_blank" rel="noreferrer">lyc8503</a>）· 由 ❤ <a href="https://github.com/paeardog" target="_blank" rel="noreferrer">eardog</a> 二次修改</p>'

  return (
    <footer className="footer">
      <div dangerouslySetInnerHTML={{ __html: pageConfig.customFooter ?? defaultFooter }} />
    </footer>
  )
}

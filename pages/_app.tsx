import '@/styles/fonts.css'
import '@/styles/global.css'
import type { AppProps } from 'next/app'
import { useTheme } from '@/util/theme'
import NoSsr from '@/components/NoSsr'
import '@/util/i18n'

function Client({ Component, pageProps }: AppProps) {
  const theme = useTheme()
  return <Component {...pageProps} theme={theme} />
}

export default function App(props: AppProps) {
  return (
    <NoSsr>
      <Client {...props} />
    </NoSsr>
  )
}

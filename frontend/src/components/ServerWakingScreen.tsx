import { useEffect, useState } from 'react'
import { Box, CircularProgress, Typography } from '@mui/material'

// 通常の読み込みでメッセージがちらつかないよう、少し待ってから起動中の説明を出す
const SHOW_MESSAGE_AFTER_MS = 3000

export default function ServerWakingScreen() {
  const [showMessage, setShowMessage] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShowMessage(true), SHOW_MESSAGE_AFTER_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        px: 3,
        textAlign: 'center',
      }}
    >
      <CircularProgress color="primary" />
      {showMessage && (
        <>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            サーバーを起動しています…
          </Typography>
          <Typography variant="body2" color="text.secondary">
            しばらく使われていなかったため、表示まで最大1分ほどかかります
          </Typography>
        </>
      )}
    </Box>
  )
}

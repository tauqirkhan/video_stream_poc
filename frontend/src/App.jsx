import { useRef } from 'react'
import './App.css'
import videojs from 'video.js'
import VideoPlayer from "./VideoPlayer.jsx"

function App() {
  const playerRef = useRef(null)
  // Currently hardcoded, but in usally or in production need to get it with GET request
  const videoLink = "http://localhost:8000/uploads/courses/dc53fd2f-35a2-4fb4-b087-d5024b470027/index.m3u8"
  
  const videoJsOptions = {
    autoplay: true,
    controls: true,
    responsive: true,
    sources: [{
      src: videoLink,
      type: 'application/x-mpegURL'
    }]
  }

  const handlePlayerReady = (player) => {
    playerRef.current = player;

    // You can handle player events here, for example:
    player.on('waiting', () => {
      videojs.log('player is waiting');
    });

    player.on('dispose', () => {
      videojs.log('player will dispose');
    });
  };


  return (
    <div>
      <h1>
        Video Player
      </h1>
      <VideoPlayer
        options={videoJsOptions}
        onReady={handlePlayerReady}
      />
    </div>
  )
}

export default App

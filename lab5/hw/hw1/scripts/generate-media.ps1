$ErrorActionPreference = 'Stop'
$hw1Root = Split-Path -Parent $PSScriptRoot
$outputPath = Join-Path $hw1Root 'public/media/demo-60fps.mp4'
ffmpeg -hide_banner -loglevel error -y -f lavfi -i 'testsrc2=size=540x960:rate=60:duration=6' -vf 'hue=s=0,colorchannelmixer=rr=0.35:gg=0.8:bb=0.65' -c:v libx264 -crf 28 -pix_fmt yuv420p -movflags +faststart -an $outputPath
if ($LASTEXITCODE -ne 0) { throw 'FFmpeg generation failed' }
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames,duration -of json $outputPath
if ($LASTEXITCODE -ne 0) { throw 'FFprobe failed' }

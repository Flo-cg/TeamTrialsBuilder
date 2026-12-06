Add-Type -AssemblyName System.Drawing

$src = Join-Path $PSScriptRoot "..\assets\emblem-source.png"
$dst = Join-Path $PSScriptRoot "..\assets\collection-emblem.png"
$bmp = [System.Drawing.Bitmap]::FromFile($src)
$out = New-Object System.Drawing.Bitmap($bmp.Width, $bmp.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

for ($y = 0; $y -lt $bmp.Height; $y++) {
  for ($x = 0; $x -lt $bmp.Width; $x++) {
    $c = $bmp.GetPixel($x, $y)
    # The artwork is green ink on white. A low red channel means ink.
    $alpha = 255 - $c.R
    if ($alpha -lt 12) { $alpha = 0 }
    $out.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, 255, 255, 255))
  }
}
$out.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png)
$out.Dispose()
$bmp.Dispose()
Write-Output "saved $dst"


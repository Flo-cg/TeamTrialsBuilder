param(
  [string]$Directory = (Join-Path $PSScriptRoot "..\assets\chibi"),
  [int]$Padding = 2
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$source = @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class ChibiCropper
{
    public static string Crop(string path, int padding)
    {
        byte[] pngBytes = null;
        int width;
        int height;
        Rectangle cropRect;

        using (var src = new Bitmap(path))
        {
            var sourceRect = new Rectangle(0, 0, src.Width, src.Height);
            using (var work = src.Clone(sourceRect, PixelFormat.Format32bppArgb))
            {
                width = work.Width;
                height = work.Height;
                var sourceData = work.LockBits(sourceRect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
                int sourceStride = sourceData.Stride;
                var sourceBytes = new byte[sourceStride * height];

                try
                {
                    Marshal.Copy(sourceData.Scan0, sourceBytes, 0, sourceBytes.Length);
                }
                finally
                {
                    work.UnlockBits(sourceData);
                }

                int minX = width;
                int minY = height;
                int maxX = -1;
                int maxY = -1;

                for (int y = 0; y < height; y++)
                {
                    int row = y * sourceStride;
                    for (int x = 0; x < width; x++)
                    {
                        if (sourceBytes[row + (x * 4) + 3] <= 2) continue;
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }

                if (maxX < 0) return "empty";

                int x0 = Math.Max(0, minX - padding);
                int y0 = Math.Max(0, minY - padding);
                int x1 = Math.Min(width - 1, maxX + padding);
                int y1 = Math.Min(height - 1, maxY + padding);
                cropRect = new Rectangle(x0, y0, x1 - x0 + 1, y1 - y0 + 1);

                if (cropRect.Width == width && cropRect.Height == height) return "unchanged";

                using (var dest = new Bitmap(cropRect.Width, cropRect.Height, PixelFormat.Format32bppArgb))
                {
                    var destRect = new Rectangle(0, 0, cropRect.Width, cropRect.Height);
                    var destData = dest.LockBits(destRect, ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
                    int destStride = destData.Stride;
                    var destBytes = new byte[destStride * cropRect.Height];

                    try
                    {
                        for (int y = 0; y < cropRect.Height; y++)
                        {
                            Buffer.BlockCopy(
                                sourceBytes,
                                ((y0 + y) * sourceStride) + (x0 * 4),
                                destBytes,
                                y * destStride,
                                cropRect.Width * 4);
                        }

                        Marshal.Copy(destBytes, 0, destData.Scan0, destBytes.Length);
                    }
                    finally
                    {
                        dest.UnlockBits(destData);
                    }

                    using (var stream = new MemoryStream())
                    {
                        dest.Save(stream, ImageFormat.Png);
                        pngBytes = stream.ToArray();
                    }
                }
            }
        }

        File.WriteAllBytes(path, pngBytes);
        return "cropped";
    }
}
'@

Add-Type -TypeDefinition $source -ReferencedAssemblies System.Drawing

$files = Get-ChildItem -Path $Directory -Filter "*.png" -File
$cropped = 0
$unchanged = 0
$failed = 0

foreach ($file in $files) {
  try {
    $result = [ChibiCropper]::Crop($file.FullName, $Padding)
    if ($result -eq "cropped") { $cropped++ }
    elseif ($result -eq "unchanged") { $unchanged++ }
    else { $failed++ }
  } catch {
    $failed++
    Write-Warning "Could not crop $($file.Name): $($_.Exception.Message)"
  }
}

Write-Output "Chibi crop complete: $cropped cropped, $unchanged unchanged, $failed failed."

#!/usr/bin/env python3
"""Télécharge l'audio d'une vidéo YouTube au format MP3."""

import argparse
import shutil
import sys
from pathlib import Path

import imageio_ffmpeg
import yt_dlp


def get_ffmpeg_path() -> str:
    bundled = imageio_ffmpeg.get_ffmpeg_exe()
    if bundled:
        return bundled

    system_ffmpeg = shutil.which("ffmpeg")
    if system_ffmpeg:
        return system_ffmpeg

    print(
        "Erreur : ffmpeg introuvable.\n"
        "Réinstallez les dépendances : pip install -r requirements.txt",
        file=sys.stderr,
    )
    sys.exit(1)


def download_mp3(url: str, output_dir: Path, ffmpeg_path: str) -> Path:
    output_dir.mkdir(parents=True, exist_ok=True)
    output_template = str(output_dir / "%(title)s.%(ext)s")

    ydl_opts = {
        "format": "bestaudio/best",
        "outtmpl": output_template,
        "ffmpeg_location": ffmpeg_path,
        "postprocessors": [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": "mp3",
                "preferredquality": "192",
            }
        ],
        "quiet": False,
        "no_warnings": False,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=True)
        base_path = Path(ydl.prepare_filename(info))
        mp3_path = base_path.with_suffix(".mp3")

    return mp3_path


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Télécharge une vidéo YouTube au format MP3."
    )
    parser.add_argument("url", help="URL de la vidéo YouTube")
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=Path("downloads"),
        help="Dossier de destination (défaut : downloads)",
    )
    args = parser.parse_args()

    ffmpeg_path = get_ffmpeg_path()

    print(f"Téléchargement en cours : {args.url}")
    try:
        mp3_path = download_mp3(args.url, args.output, ffmpeg_path)
        print(f"\nTerminé ! Fichier enregistré : {mp3_path}")
    except yt_dlp.utils.DownloadError as exc:
        print(f"Erreur de téléchargement : {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

# Voz incluida de Entrena en casa

Los MP3 son instrucciones originales de la app sintetizadas con Piper TTS 1.4.1 y Davefx, español de España. El navegador descarga únicamente los clips estáticos de la app y el service worker los incluye en el paquete v11. El modelo y el sintetizador quedan fuera de la PWA.

## Procedencia y licencia

La ficha de Davefx v1.0.0 identifica el corpus Nabu Casa como CC0. El repositorio de modelos Piper declara MIT. Piper TTS 1.4.1 (GPL-3.0) se usa como herramienta de desarrollo; la distribución de la PWA solo incluye su salida de audio. [Ficha v1.0.0](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/es/es_ES/davefx/medium/MODEL_CARD) · [Repositorio de modelos](https://huggingface.co/rhasspy/piper-voices) · [Piper TTS 1.4.1](https://pypi.org/project/piper-tts/1.4.1/)

Hugging Face devolvió HTTP 403 en el entorno de generación. Se usó el paquete Davefx sin cuantizar de Sherpa-ONNX, activo GitHub **324610525**, con su propia representación ONNX y la misma ficha CC0. Su checksum difiere del ONNX de Hugging Face. El generador comprueba los dos archivos extraídos por SHA-256.

| Archivo | SHA-256 |
| --- | --- |
| Paquete | `a3f6beb54a9cb893279f72978a22f807a4d9fc9c7848157b524d5cc7b7f58b22` |
| ONNX de Sherpa | `6826f9ac3fb4aac5c89c597f76ff32e84e7a0dea9469a6f18d1d387b696163eb` |
| Configuración | `0e0dda87c732f6f38771ff274a6380d9252f327dca77aa2963d5fbdf9ec54842` |

## Regenerar

Desde la raíz del repositorio, con Node y FFmpeg 7.1.5 con libmp3lame. El guion usa las frases de `voice.mjs` y las rutinas del proyecto.

```sh
python3 -m venv /tmp/entrena-voice
/tmp/entrena-voice/bin/pip install piper-tts==1.4.1 onnxruntime==1.32.0
curl -fL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-es_ES-davefx-medium.tar.bz2 -o /tmp/davefx-entrena.tar.bz2
echo 'a3f6beb54a9cb893279f72978a22f807a4d9fc9c7848157b524d5cc7b7f58b22  /tmp/davefx-entrena.tar.bz2' | sha256sum -c -
tar -xjf /tmp/davefx-entrena.tar.bz2 -C /tmp
/tmp/entrena-voice/bin/python scripts/generate-voice.py /tmp/vits-piper-es_ES-davefx-medium/es_ES-davefx-medium.onnx
```

Los 21 clips están codificados en MP3 mono a 22.050 Hz y 32 kb/s. Suman 306.931 bytes. Si cambian los clips, actualiza la caché y el pie de versión.

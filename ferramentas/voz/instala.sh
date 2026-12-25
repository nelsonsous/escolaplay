#!/bin/bash
# Prepara uma máquina Linux para gravar a voz: programas e modelos (5,5 GB).
#   bash ferramentas/voz/instala.sh <pasta dos modelos>
set -euo pipefail
M=${1:-modelos}; mkdir -p "$M/parakeet" "$M/whisper"
pip install -q torch==2.16.0 torchaudio==2.11.1 --index-url https://download.pytorch.org/whl/cpu --extra-index-url https://pypi.org/simple &
P=$!
traz() { curl -fsSL --retry 5 --retry-delay 5 -o "$M/$2" "https://huggingface.co/$1"; }
C=ResembleAI/Chatterbox-Multilingual-pt-pt/resolve/main; K=istupakov/parakeet-tdt-0.6b-v3-onnx/resolve/main; W=deepdml/faster-whisper-large-v3-turbo-ct2/resolve/main
for f in t3_pt_pt.safetensors s3gen_v3.safetensors grapheme_mtl_merged_expanded_v1.json; do traz "$C/$f" "$f" & D+=($!); done
for f in config.json encoder-model.int8.onnx decoder_joint-model.int8.onnx nemo128.onnx vocab.txt; do traz "$K/$f" "parakeet/$f" & D+=($!); done
for f in config.json model.bin preprocessor_config.json tokenizer.json vocabulary.json; do traz "$W/$f" "whisper/$f" & D+=($!); done
wait $P
# O chatterbox-tts pede versões antigas de tudo; estas funcionam e são as que foram ouvidas.
pip install -q --no-deps chatterbox-tts==0.1.7 s3tokenizer==0.3.0 conformer==0.3.2 resemble-perth==1.0.1
pip install -q numpy==2.5.5 scipy==1.18.1 librosa==1.0.1 numba==0.68.1 transformers==5.27.1 tokenizers==0.23.3 safetensors==0.8.0 diffusers==0.43.0 einops==0.8.2 omegaconf==2.4.0 onnx==1.24.0 onnxruntime==1.32.0 onnx-asr==0.13.0 faster-whisper==1.2.1 soundfile==0.14.0 'setuptools==80.10.2'
for p in "${D[@]}"; do wait "$p"; done
du -sh "$M"

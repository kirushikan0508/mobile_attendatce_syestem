import os
import urllib.request

models_dir = 'models'
os.makedirs(models_dir, exist_ok=True)

urls = {
    'face_detection_yunet_2023mar.onnx': 'https://github.com/opencv/opencv_zoo/raw/master/models/face_detection_yunet/face_detection_yunet_2023mar.onnx',
    'face_recognition_sface_2021dec.onnx': 'https://github.com/opencv/opencv_zoo/raw/master/models/face_recognition_sface/face_recognition_sface_2021dec.onnx'
}

for filename, url in urls.items():
    filepath = os.path.join(models_dir, filename)
    if not os.path.exists(filepath):
        print(f'Downloading {filename}...')
        urllib.request.urlretrieve(url, filepath)
        print(f'{filename} downloaded.')
    else:
        print(f'{filename} already exists.')
print('Done.')

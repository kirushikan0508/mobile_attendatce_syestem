import os
import urllib.request

urls = {
    'face_detection_yunet_2023mar.onnx': 'https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx',
    'face_recognition_sface_2021dec.onnx': 'https://github.com/opencv/opencv_zoo/raw/main/models/face_recognition_sface/face_recognition_sface_2021dec.onnx'
}

os.makedirs('models', exist_ok=True)
for name, url in urls.items():
    print(f'Downloading {name} from {url}...')
    path = os.path.join('models', name)
    try:
        class LFS_Redirect_Handler(urllib.request.HTTPRedirectHandler):
            def http_error_302(self, req, fp, code, msg, headers):
                print(f"Redirected to: {headers['Location']}")
                return urllib.request.HTTPRedirectHandler.http_error_302(self, req, fp, code, msg, headers)

        opener = urllib.request.build_opener(LFS_Redirect_Handler)
        urllib.request.install_opener(opener)
        
        response = urllib.request.urlopen(url)
        content = response.read()
        with open(path, 'wb') as f:
            f.write(content)
        print(f'Saved {name}, size: {len(content)}')
    except Exception as e:
        print(f'Error: {e}')
print('Done!')

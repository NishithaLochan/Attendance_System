# -*- coding: utf-8 -*-
"""
Anti-spoofing service using MiniFASNet
"""
from __future__ import annotations

import os
import cv2
import numpy as np
import torch
import warnings

from src.anti_spoof_predict import AntiSpoofPredict
from src.generate_patches import CropImage
from src.utility import parse_model_name

warnings.filterwarnings('ignore')

# Get the directory where this file is located
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(CURRENT_DIR)
MODEL_DIR = os.path.join(BACKEND_DIR, "resources", "anti_spoof_models")

class AntiSpoofService:
    def __init__(self):
        """Initialize anti-spoofing service"""
        self.device = torch.device('cuda:0' if torch.cuda.is_available() else 'cpu')
        self.model_dir = MODEL_DIR
        
    def check_image_ratio(self, image: np.ndarray) -> bool:
        """Check if image has appropriate aspect ratio (3:4)"""
        height, width, channel = image.shape
        if width / height != 3 / 4:
            return False
        return True
    
    def crop_image_with_ratio(self, img: np.ndarray, height: int, width: int, middle: int) -> np.ndarray:
        """Crop image to maintain aspect ratio"""
        h, w = img.shape[:2]
        h = h - h % 4
        new_w = int(h / height) * width
        startx = middle - new_w // 2
        endx = middle + new_w // 2
        
        if startx <= 0:
            cropped_img = img[0:h, 0:new_w]
        elif endx >= w:
            cropped_img = img[0:h, w-new_w:w]
        else:
            cropped_img = img[0:h, startx:endx]
        
        return cropped_img
    
    def test_liveness(self, image: np.ndarray) -> tuple[bool, float, str]:
        """
        Test if the image is a real face or a spoof attempt.
        
        Args:
            image: numpy array of the image (BGR format from OpenCV)
            
        Returns:
            tuple: (is_real, confidence, message)
                - is_real: True if real face, False if spoof
                - confidence: confidence score
                - message: description of the result
        """
        try:
            # Initialize models
            model_test = AntiSpoofPredict(self.device)
            image_cropper = CropImage()
            
            # Resize image to 3:4 ratio
            image = cv2.resize(image, (int(image.shape[0] * 3 / 4), image.shape[0]))
            
            # Check image ratio
            if not self.check_image_ratio(image):
                return False, 0.0, "Image aspect ratio should be 3:4"
            
            # Get bounding box
            image_bbox = model_test.get_bbox(image)
            prediction = np.zeros((1, 3))
            
            # Test with all models in the directory
            for model_name in os.listdir(self.model_dir):
                h_input, w_input, model_type, scale = parse_model_name(model_name)
                param = {
                    "org_img": image,
                    "bbox": image_bbox,
                    "scale": scale,
                    "out_w": w_input,
                    "out_h": h_input,
                    "crop": True,
                }
                if scale is None:
                    param["crop"] = False
                
                img = image_cropper.crop(**param)
                prediction += model_test.predict(img, os.path.join(self.model_dir, model_name))
            
            # Get result
            label = np.argmax(prediction)
            value = prediction[0][label] / 2
            
            # Label 0 or 1 means real, label 2 means fake
            # Lower label values indicate real faces
            if label <= 1:
                return True, float(value), "Real face detected"
            else:
                return False, float(value), "Spoofing attempt detected"
                
        except Exception as e:
            return False, 0.0, f"Anti-spoofing check failed: {str(e)}"

# Global instance
anti_spoof_service = AntiSpoofService()

---
title: Structure from Motion — Reconstructing 3D from 2D
date: 2025-03-22
excerpt: How I built a complete SfM pipeline that turns a set of photographs into a 3D point cloud, and what it taught me about multi-view geometry.
tags: [Computer Vision, SfM, 3D Reconstruction, OpenCV]
---

# Structure from Motion — Reconstructing 3D from 2D

Structure from Motion (SfM) is one of those problems that sounds impossible until you see it work. Given a handful of ordinary photographs, recover the full 3D geometry of the scene and the camera positions. This post covers my implementation and the math behind it.

## The Pipeline

My SfM pipeline follows the classical approach:

1. **Feature Detection** — Extract SIFT keypoints from each image
2. **Feature Matching** — Match keypoints between image pairs using FLANN
3. **Geometric Verification** — Estimate the Fundamental matrix with RANSAC to filter outliers
4. **Camera Pose Recovery** — Decompose the Essential matrix to get relative rotation and translation
5. **Triangulation** — Compute 3D points from matched 2D correspondences
6. **Bundle Adjustment** — Jointly optimize all camera poses and 3D points

## Key Insight: Epipolar Geometry

The fundamental insight of multi-view geometry is the **epipolar constraint**. For any point in one image, its corresponding point in another image must lie on a specific line (the epipolar line). This constraint dramatically reduces the search space for matching.

The **Fundamental matrix** `F` encodes this relationship. For corresponding points `x` and `x'`:

```
x'^T * F * x = 0
```

This single equation is the foundation of the entire pipeline.

## Challenges I Faced

- **Scale ambiguity**: Monocular SfM can only recover geometry up to an unknown scale. Without a known baseline or object size, the reconstruction could be 1cm or 100m.
- **Feature matching noise**: Even with SIFT + RANSAC, outliers sneak through. Robust estimation is essential.
- **Drift in long sequences**: Error accumulates as you chain more images. Loop closure and bundle adjustment help, but don't eliminate it entirely.

## Results

The pipeline successfully reconstructs dense point clouds from image sequences. Testing on standard datasets (like Fountain-P11), it achieves reconstruction accuracy within 2% of ground truth after bundle adjustment.

## Connection to My Current Research

This project directly feeds into my work at the Robotics Research Center. Understanding 3D reconstruction from images is foundational for autonomous navigation — a robot needs to build a map of its environment to navigate safely. The jump from offline SfM to real-time SLAM is the next frontier.

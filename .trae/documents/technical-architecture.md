## 1. 架构设计

```mermaid
graph TD
    A["浏览器"] --> B["React 18 + TypeScript"]
    B --> C["@react-three/fiber (3D渲染)"]
    B --> D["zustand (状态管理)"]
    C --> E["@react-three/drei (辅助组件)"]
    C --> F["@react-three/rapier (物理引擎)"]
    C --> G["three.js (底层3D)"]
    D --> H["UI组件 (TailwindCSS)"]
    
    style C fill:#7dd3fc,stroke:#0284c7
    style F fill:#fca5a5,stroke:#dc2626
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite@6
- **3D渲染**：three@^0.160.0 + @react-three/fiber@^8.15.0 + @react-three/drei@^9.92.0
- **物理引擎**：@react-three/rapier@^0.14.0 (基于Rapier的React绑定，高性能WASM物理引擎)
- **状态管理**：zustand@^4.4.0
- **样式方案**：tailwindcss@^3.4.0
- **初始化工具**：vite-init

## 3. 目录结构

```
src/
├── components/
│   ├── Scene.tsx          # 3D主场景
│   ├── Stone.tsx          # 单个石头组件
│   ├── StoneStack.tsx     # 石堆管理组件
│   ├── Ground.tsx         # 地面组件
│   ├── Environment.tsx    # 环境光照和氛围
│   ├── ControlPanel.tsx   # 控制面板UI
│   ├── ForceIndicator.tsx # 力度指示器
│   └── Instructions.tsx   # 操作说明
├── hooks/
│   ├── useStonePhysics.ts # 石头物理交互逻辑
│   └── useCameraControls.ts # 相机控制
├── store/
│   └── useGameStore.ts    # 游戏状态管理
├── utils/
│   ├── stoneGenerator.ts  # 石头形状生成器
│   └── physicsConfig.ts   # 物理参数配置
├── types/
│   └── index.ts           # 类型定义
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 核心技术实现

### 4.1 石头生成算法
- 使用噪声函数生成不规则扁球体几何形状
- 每块石头有随机的尺寸、缩放比例、旋转角度
- 从底部到顶部分别为：1.0 → 0.85 → 0.72 → 0.6 → 0.5 → 0.42 → 0.35 比例递减

### 4.2 物理配置
- 重力：9.81 m/s²
- 石头密度：2.5
- 静摩擦系数：0.8
- 动摩擦系数：0.6
-  restitution（弹性）：0.2
- 轻推阈值：< 5N，重推阈值：> 15N

### 4.3 交互实现
- Raycaster 检测鼠标悬停的石头
- mousedown → mousemove → mouseup 计算拖拽向量
- 根据拖拽距离和时间计算施加的冲量
- 对石头施加局部坐标系下的冲量

### 4.4 重置机制
- 保存初始堆叠状态的位置和旋转
- 重置时通过动画过渡将石头移回原位
- 重置物理世界状态

## 5. 性能优化
- 使用 InstancedMesh 渲染多块石头（如需要）
- 物理步长固定为 1/60 秒
- 限制最大物理实体数量为12个
- 静止休眠优化：速度低于阈值的物体进入休眠状态

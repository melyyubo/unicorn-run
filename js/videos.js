// 精選訓練影片（2026/12/09 已逐支確認可播放）。lang：zh 中文 / en 英文
'use strict';

const VIDEOS = {
  hip: [
    { id: 'iA492d6WgZI', lang: 'en', title: 'Hip Activation for Runners（8 分鐘跑前激活）', by: 'John Hedengren' },
    { id: 'D8Farno0T0s', lang: 'zh', title: '跑者臀肌訓練：髖關節外展肌群', by: '生活不倒翁 Daruma Life' },
    { id: 'jrMKz8kBnsU', lang: 'en', title: '10 Minute Hip Mobility for Runners Follow Along', by: 'The Planted Runner' },
    { id: 'pyc5P3iFcoc', lang: 'zh', title: '五個髖穩定訓練動作｜臀中肌訓練', by: '練健康 LKK Wellness（陳曉謙物理治療師）' },
    { id: 'Hxy2RXjPhJ4', lang: 'en', title: '12 Min Hip Mobility for Runners', by: 'Run and Stretch' },
    { id: 'JhZXxxllX4E', lang: 'zh', title: '跑步前先學會髖關節發力技巧', by: 'Soonnet' },
    { id: 'xZcdcx0Ct7c', lang: 'en', title: 'Hip Mobility Yoga for Runners', by: 'Mobility Doc' },
    { id: 'znEKf9tbtq4', lang: 'zh', title: '【彈力帶訓練】打造有功能的臀肌', by: '小葛教練' },
    { id: 'uLNvM1h5IG0', lang: 'en', title: 'Hip Mobility Routine for Runners（髖、膝、下背）', by: 'Dr. Jordan Fairley' },
    { id: 'q_qJQlCDdtc', lang: 'en', title: 'Runner Hip & Knee Mobility', by: 'Run and Stretch' },
  ],
  arch: [
    { id: '9bwMrxQMb_g', lang: 'zh', title: '縮足運動訓練足弓，告別足底痛', by: '啾c物理治療師' },
    { id: 'CBlvcD5gQVk', lang: 'en', title: 'Foot Strengthening Exercises for Runners', by: 'Stronger Runner' },
    { id: 'axuqGQfgcV0', lang: 'zh', title: '扁平足一定要試試的足弓訓練', by: '練健康 LKK Wellness' },
    { id: 'xM4E3pc0lQg', lang: 'en', title: '6 Intrinsic Foot Muscle Strengthening Exercises', by: 'Precision Movement' },
    { id: 'HUZjenKy6Dw', lang: 'zh', title: '足底小腿訓練：建立足弓、踝關節穩定', by: '純素健身教練 Joy' },
    { id: 'iaxMPHOVijM', lang: 'en', title: 'Strength Training for Runners: Feet', by: 'Stronger Runner' },
    { id: 'N8qy92dXpzU', lang: 'en', title: '7 Exercises to Strengthen Your Arches', by: 'Paul Marquis PT' },
    { id: 'vPMXrNdfz54', lang: 'en', title: '3 Simple Foot Strengthening Exercises', by: 'Bob & Brad' },
    { id: 'irxoT58JyJk', lang: 'en', title: '4 Exercises to Strengthen Your Arches', by: 'Rehab Science' },
  ],
  ankle: [
    { id: 'kHcisuNRtOk', lang: 'zh', title: '跑步踝關節保護秘笈', by: 'Soonnet' },
    { id: '6nz6kDUgirc', lang: 'en', title: 'Foot and Ankle Strengthening for Runners', by: 'The Run Experience' },
    { id: '0_m1BeIihVw', lang: 'en', title: '10 Minute Ankle Stability for Trail Runners', by: 'Vert Run' },
    { id: 'KUWnNNvJH2I', lang: 'en', title: '8 Exercises to Build Ankle Strength for Trail Running', by: 'RunLab' },
    { id: 'X7DvnV2m7Us', lang: 'en', title: 'The 3 Easiest Ankle Strength Exercises', by: 'Wild Ginger Running' },
    { id: 'NGsMZpOh2Bc', lang: 'en', title: '20 Min Foot & Ankle Strength Routine', by: 'mobility by julia reppel' },
    { id: 'L88N1dOmvI4', lang: 'en', title: '5 Exercises for Ankle Instability', by: 'Rehab Science' },
    { id: '0q0qBzbb7Bs', lang: 'en', title: 'Ankle Strengthening Workout for Runners', by: 'RunnerDude' },
    { id: '3cshg8vOIdw', lang: 'en', title: 'Ankle Health for Trail Runners', by: 'Freetrail' },
  ],
  stretch: [
    { id: 'KqY3Vpb_n7w', lang: 'en', title: '10 Min Essential Stretching for Runners', by: 'mobility by julia reppel' },
    { id: '6NApl8mBoVU', lang: 'en', title: '10 Min Post Running Stretches', by: 'Run and Stretch' },
    { id: 'f0AaeNIgYJM', lang: 'en', title: 'Feel Good Flow: 10 Min Post Run Stretch', by: 'Run Better with Ash' },
    { id: 'bueLwvpjEfo', lang: 'en', title: '10 Min Post Run Stretching for Recovery', by: 'Relaxed Running' },
    { id: 'qz08T3uWn00', lang: 'en', title: 'After Running Yoga（10 分鐘）', by: 'Yin Yoga with Katie' },
    { id: '9czeVGeO6z8', lang: 'en', title: '10 Min Post Run Stretch | Yoga for Runners', by: 'Run and Stretch' },
    { id: 'h2c4izDhBYc', lang: 'en', title: 'Quick 10 Minute Post-Run Stretch', by: 'RunWithJ' },
    { id: 'mzMTvrOsZXg', lang: 'en', title: '10 Min Daily Runners Stretch', by: 'Run and Stretch' },
  ],
};

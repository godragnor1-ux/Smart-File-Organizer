// Utility for generating a realistic sandbox file system with duplicates and various types

export const INITIAL_CATEGORIES = {
  Documents: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'md'],
  Images: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'],
  Audio: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a'],
  Videos: ['mp4', 'mkv', 'avi', 'mov', 'wmv', 'webm'],
  Archives: ['zip', 'rar', '7z', 'tar', 'gz'],
  Code: ['java', 'js', 'ts', 'py', 'cpp', 'html', 'css', 'json', 'xml', 'sql'],
  Executables: ['exe', 'dmg', 'pkg', 'deb', 'sh', 'bat']
};

export const CATEGORY_COLORS = {
  Documents: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30', hex: '#3b82f6' },
  Images: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30', hex: '#10b981' },
  Audio: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30', hex: '#a855f7' },
  Videos: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30', hex: '#f43f5e' },
  Archives: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', hex: '#f59e0b' },
  Code: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30', hex: '#06b6d4' },
  Executables: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30', hex: '#f97316' },
  Others: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/30', hex: '#64748b' }
};

export const getCategoryForExtension = (ext, rules = INITIAL_CATEGORIES) => {
  if (!ext) return 'Others';
  const cleanExt = ext.toLowerCase().replace('.', '');
  for (const [cat, exts] of Object.entries(rules)) {
    if (exts.includes(cleanExt)) return cat;
  }
  return 'Others';
};

export const generateSampleFiles = () => {
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;

  return [
    // Documents
    {
      id: 'f-1',
      name: 'Q4_Financial_Report_2025.pdf',
      path: '/Downloads/Unorganized/Q4_Financial_Report_2025.pdf',
      extension: 'pdf',
      size: 4520000,
      category: 'Documents',
      hash: 'hash_doc_q4_9921',
      lastModified: new Date(now - 2 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-2',
      name: 'Project_Proposal_Draft_v1.docx',
      path: '/Downloads/Unorganized/Project_Proposal_Draft_v1.docx',
      extension: 'docx',
      size: 1250000,
      category: 'Documents',
      hash: 'hash_doc_prop_3310',
      lastModified: new Date(now - 5 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-3',
      name: 'Project_Proposal_Draft_v1 (copy).docx',
      path: '/Downloads/Unorganized/Project_Proposal_Draft_v1 (copy).docx',
      extension: 'docx',
      size: 1250000,
      category: 'Documents',
      hash: 'hash_doc_prop_3310', // DUPLICATE OF f-2
      lastModified: new Date(now - 1 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-4',
      name: 'Employee_Tax_Summary_2025.xlsx',
      path: '/Downloads/Unorganized/Employee_Tax_Summary_2025.xlsx',
      extension: 'xlsx',
      size: 890000,
      category: 'Documents',
      hash: 'hash_doc_tax_1102',
      lastModified: new Date(now - 12 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },

    // Images
    {
      id: 'f-5',
      name: 'IMG_20260815_Beach_Sunset.jpg',
      path: '/Downloads/Unorganized/IMG_20260815_Beach_Sunset.jpg',
      extension: 'jpg',
      size: 5800000,
      category: 'Images',
      hash: 'hash_img_beach_5521',
      lastModified: new Date(now - 10 * DAY).toISOString(),
      location: '/Downloads/Unorganized',
      thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'f-6',
      name: 'IMG_20260815_Beach_Sunset_backup.jpg',
      path: '/Downloads/Unorganized/IMG_20260815_Beach_Sunset_backup.jpg',
      extension: 'jpg',
      size: 5800000,
      category: 'Images',
      hash: 'hash_img_beach_5521', // DUPLICATE OF f-5
      lastModified: new Date(now - 8 * DAY).toISOString(),
      location: '/Downloads/Unorganized',
      thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'f-7',
      name: 'Logo_Transparent_Vector.png',
      path: '/Downloads/Unorganized/Logo_Transparent_Vector.png',
      extension: 'png',
      size: 2100000,
      category: 'Images',
      hash: 'hash_img_logo_7712',
      lastModified: new Date(now - 20 * DAY).toISOString(),
      location: '/Downloads/Unorganized',
      thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80'
    },

    // Code
    {
      id: 'f-8',
      name: 'FileOrganizerService.java',
      path: '/Downloads/Unorganized/FileOrganizerService.java',
      extension: 'java',
      size: 18400,
      category: 'Code',
      hash: 'hash_code_java_9901',
      lastModified: new Date(now - 1 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-9',
      name: 'server_script.py',
      path: '/Downloads/Unorganized/server_script.py',
      extension: 'py',
      size: 9200,
      category: 'Code',
      hash: 'hash_code_py_4412',
      lastModified: new Date(now - 3 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-10',
      name: 'styles_main_v2.css',
      path: '/Downloads/Unorganized/styles_main_v2.css',
      extension: 'css',
      size: 34000,
      category: 'Code',
      hash: 'hash_code_css_8812',
      lastModified: new Date(now - 4 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },

    // Archives & Audio & Video
    {
      id: 'f-11',
      name: 'Database_Backup_2026.zip',
      path: '/Downloads/Unorganized/Database_Backup_2026.zip',
      extension: 'zip',
      size: 45000000,
      category: 'Archives',
      hash: 'hash_arch_db_0099',
      lastModified: new Date(now - 15 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-12',
      name: 'Database_Backup_2026 (1).zip',
      path: '/Downloads/Unorganized/Database_Backup_2026 (1).zip',
      extension: 'zip',
      size: 45000000,
      category: 'Archives',
      hash: 'hash_arch_db_0099', // DUPLICATE OF f-11
      lastModified: new Date(now - 2 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-13',
      name: 'Podcast_Episode_42.mp3',
      path: '/Downloads/Unorganized/Podcast_Episode_42.mp3',
      extension: 'mp3',
      size: 28000000,
      category: 'Audio',
      hash: 'hash_audio_pod_112',
      lastModified: new Date(now - 7 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-14',
      name: 'Product_Demo_Walkthrough.mp4',
      path: '/Downloads/Unorganized/Product_Demo_Walkthrough.mp4',
      extension: 'mp4',
      size: 112000000,
      category: 'Videos',
      hash: 'hash_vid_demo_882',
      lastModified: new Date(now - 6 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    },
    {
      id: 'f-15',
      name: 'Setup_Installer_v3.dmg',
      path: '/Downloads/Unorganized/Setup_Installer_v3.dmg',
      extension: 'dmg',
      size: 85000000,
      category: 'Executables',
      hash: 'hash_exec_setup_991',
      lastModified: new Date(now - 18 * DAY).toISOString(),
      location: '/Downloads/Unorganized'
    }
  ];
};

export const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

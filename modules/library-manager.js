/* ELECTROFIX — Digital Library Section Manager (Local IndexedDB + JSON Export/Import)
   Merges built-in WebP sections with local user overrides, custom sections,
   sub-sections, reordering, visibility toggles, favorites, and deletion flags.
   Never claims to modify GitHub repository files directly from the browser. */
import { SECTIONS as BUILT_IN_SECTIONS } from '../data/library-sections.js';
import { idbGet, idbGetAll, idbPut, idbDelete } from './storage.js';
import { sanitizeUrl, stripDangerousKeys } from './utils.js';

export const BUILT_IN_SECTION_DEFAULTS = {
  electronics: {
    icon: 'components',
    category: 'electronics',
    description: {
      ar: 'أساسيات الكهرباء والقياس، البطاريات وأنظمة UPS، الشبكات، صيانة اللابتوبات، والأجهزة والأدوات الأساسية.',
      en: 'Electricity & metering basics, batteries & UPS systems, networking, laptop repair, and essential bench tools.'
    },
    cover: './assets/images/hero-workbench.jpg',
    updatedAt: '2026-12-28'
  },
  'google-microsoft': {
    icon: 'cloud',
    category: 'software',
    description: {
      ar: 'شروحات متكاملة لخدمات وأدوات منظومتي Google Workspace وMicrosoft 365 وإدارة الإنتاجية السحابية.',
      en: 'Comprehensive guides for Google Workspace and Microsoft 365 ecosystems and cloud productivity tools.'
    },
    cover: './assets/images/lab-instruments.jpg',
    updatedAt: '2026-12-28'
  },
  windows: {
    icon: 'windows',
    category: 'systems',
    description: {
      ar: 'دليل عملي لنظام ويندوز، أوامر الصيانة، إدارة النظام، الأدوات المساعدة، واستكشاف الأعطال.',
      en: 'Practical guide to Windows OS, maintenance commands, system administration, utilities, and troubleshooting.'
    },
    cover: './assets/images/microscope-smd.jpg',
    updatedAt: '2026-12-28'
  },
  servers: {
    icon: 'server',
    category: 'systems',
    description: {
      ar: 'مصطلحات ومفاهيم أساسية لإدارة خوادم Windows Server والشبكات المؤسسية والدليل النشط.',
      en: 'Core terminology and concepts for Windows Server administration, enterprise networking, and Active Directory.'
    },
    cover: './assets/images/smps-board.jpg',
    updatedAt: '2026-12-28'
  },
  dev: {
    icon: 'code',
    category: 'development',
    description: {
      ar: 'أساسيات Git وGitHub وتصميم وبناء المواقع الحديثة وإدارة المستودعات والنشر على GitHub Pages.',
      en: 'Git and GitHub essentials, modern web design fundamentals, repository workflows, and GitHub Pages publishing.'
    },
    cover: './assets/images/dcdc-buck-module.jpg',
    updatedAt: '2026-12-28'
  },
  ai: {
    icon: 'spark',
    category: 'ai',
    description: {
      ar: 'دليل استخدام Google AI Studio وبناء التطبيقات والتجارب العملية بالاعتماد على النماذج الحديثة.',
      en: 'Hands-on guide to Google AI Studio workflows, prompting, and building practical experiments.'
    },
    cover: './assets/images/cmp-mcu-memory.jpg',
    updatedAt: '2026-12-28'
  }
};

export const SECTION_CATEGORIES = [
  { id: 'all', label: { ar: 'كل التصنيفات', en: 'All Categories' } },
  { id: 'electronics', label: { ar: 'إلكترونيات وصيانة', en: 'Electronics & Repair' } },
  { id: 'systems', label: { ar: 'أنظمة وخوادم', en: 'Systems & Servers' } },
  { id: 'software', label: { ar: 'تطبيقات وإنتاجية', en: 'Productivity & Cloud' } },
  { id: 'development', label: { ar: 'تطوير وبرمجة', en: 'Development' } },
  { id: 'ai', label: { ar: 'ذكاء اصطناعي', en: 'AI & Studio' } },
  { id: 'general', label: { ar: 'مراجع عامة', en: 'General References' } }
];

export async function getAllSections({ includeHidden = true, includeDeleted = false } = {}) {
  const overrides = await idbGetAll('librarySections');
  const map = new Map(overrides.map((o) => [o.id, o]));
  const result = [];

  BUILT_IN_SECTIONS.forEach((sec, idx) => {
    const def = BUILT_IN_SECTION_DEFAULTS[sec.id] || {};
    const ov = map.get(sec.id);
    if (ov?.deleted && !includeDeleted) {
      map.delete(sec.id);
      return;
    }
    const merged = {
      id: sec.id,
      isBuiltIn: true,
      title: ov?.title || sec.title,
      description: ov?.description || def.description || { ar: '', en: '' },
      icon: ov?.icon || def.icon || 'folder',
      cover: ov?.cover !== undefined ? sanitizeUrl(ov.cover, '') : sanitizeUrl(def.cover || '', ''),
      category: ov?.category || def.category || 'general',
      parentId: ov?.parentId || null,
      order: typeof ov?.order === 'number' ? ov.order : idx * 10,
      hidden: !!ov?.hidden,
      favorite: !!ov?.favorite,
      deleted: !!ov?.deleted,
      updatedAt: ov?.updatedAt || def.updatedAt || '2026-12-28',
      pages: sec.pages
    };
    map.delete(sec.id);
    if (includeHidden || !merged.hidden) result.push(merged);
  });

  // Remaining records are user-created custom sections
  let extraOrder = BUILT_IN_SECTIONS.length * 10 + 10;
  for (const custom of map.values()) {
    if (custom.deleted && !includeDeleted) continue;
    const merged = {
      ...custom,
      isBuiltIn: false,
      title: (custom.title && typeof custom.title === 'object') ? custom.title : { ar: 'قسم جديد', en: 'New Section' },
      description: (custom.description && typeof custom.description === 'object') ? custom.description : { ar: '', en: '' },
      icon: custom.icon || 'folder',
      cover: sanitizeUrl(custom.cover || '', ''),
      category: custom.category || 'general',
      parentId: custom.parentId || null,
      order: typeof custom.order === 'number' ? custom.order : extraOrder++,
      hidden: !!custom.hidden,
      favorite: !!custom.favorite,
      deleted: !!custom.deleted,
      updatedAt: custom.updatedAt || new Date().toISOString().slice(0, 10),
      pages: []
    };
    if (includeHidden || !merged.hidden) result.push(merged);
  }

  result.sort((a, b) => (a.order - b.order) || a.id.localeCompare(b.id));
  return result;
}

export async function getSectionById(id) {
  const all = await getAllSections({ includeHidden: true, includeDeleted: false });
  return all.find((s) => s.id === id) || null;
}

export async function saveSection(data) {
  const isNew = !data.id;
  const id = data.id || `sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
  const existing = await idbGet('librarySections', id);
  const builtIn = BUILT_IN_SECTIONS.find((s) => s.id === id);
  const def = BUILT_IN_SECTION_DEFAULTS[id] || {};

  const record = {
    id,
    isBuiltIn: !!builtIn,
    title: {
      ar: String(data.titleAr ?? data.title?.ar ?? existing?.title?.ar ?? builtIn?.title?.ar ?? '').trim(),
      en: String(data.titleEn ?? data.title?.en ?? existing?.title?.en ?? builtIn?.title?.en ?? '').trim()
    },
    description: {
      ar: String(data.descAr ?? data.description?.ar ?? existing?.description?.ar ?? def.description?.ar ?? '').trim(),
      en: String(data.descEn ?? data.description?.en ?? existing?.description?.en ?? def.description?.en ?? '').trim()
    },
    icon: data.icon ?? existing?.icon ?? def.icon ?? 'folder',
    cover: data.cover !== undefined ? sanitizeUrl(data.cover, '') : sanitizeUrl(existing?.cover ?? def.cover ?? '', ''),
    category: data.category ?? existing?.category ?? def.category ?? 'general',
    parentId: data.parentId !== undefined ? (data.parentId || null) : (existing?.parentId || null),
    order: typeof data.order === 'number' ? data.order : (existing?.order ?? (isNew ? Date.now() : 0)),
    hidden: data.hidden !== undefined ? !!data.hidden : !!existing?.hidden,
    favorite: data.favorite !== undefined ? !!data.favorite : !!existing?.favorite,
    deleted: false,
    updatedAt: new Date().toISOString().slice(0, 10)
  };
  // Prevent self-referencing or cyclic parentId hierarchies
  if (record.parentId === id) {
    record.parentId = null;
  } else if (record.parentId) {
    const allForCycle = await getAllSections({ includeHidden: true, includeDeleted: false });
    const byId = new Map(allForCycle.map((s) => [s.id, s]));
    const visited = new Set([id]);
    let cur = record.parentId;
    while (cur) {
      if (visited.has(cur)) {
        record.parentId = null;
        break;
      }
      visited.add(cur);
      cur = byId.get(cur)?.parentId || null;
    }
  }
  if (!record.title.ar && !record.title.en) {
    throw new Error('Section title is required');
  }
  if (!record.title.ar) record.title.ar = record.title.en;
  if (!record.title.en) record.title.en = record.title.ar;

  if (isNew) {
    const all = await getAllSections({ includeHidden: true });
    record.order = all.reduce((max, s) => Math.max(max, s.order || 0), 0) + 10;
  }

  await idbPut('librarySections', record);
  return getSectionById(id);
}

export async function toggleSectionFavorite(id) {
  const sec = await getSectionById(id);
  if (!sec) return false;
  const next = !sec.favorite;
  await saveSection({ ...sec, favorite: next });
  return next;
}

export async function toggleSectionHidden(id) {
  const sec = await getSectionById(id);
  if (!sec) return false;
  const next = !sec.hidden;
  await saveSection({ ...sec, hidden: next });
  return next;
}

export async function moveSectionOrder(id, direction) {
  const list = await getAllSections({ includeHidden: true });
  const idx = list.findIndex((s) => s.id === id);
  if (idx < 0) return list;
  const target = direction === 'up' ? idx - 1 : idx + 1;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[idx], copy[target]] = [copy[target], copy[idx]];
  for (let i = 0; i < copy.length; i++) {
    const item = copy[i];
    await idbPut('librarySections', {
      id: item.id,
      isBuiltIn: item.isBuiltIn,
      title: item.title,
      description: item.description,
      icon: item.icon,
      cover: item.cover,
      category: item.category,
      parentId: item.parentId,
      order: i * 10,
      hidden: !!item.hidden,
      favorite: !!item.favorite,
      deleted: !!item.deleted,
      updatedAt: item.updatedAt
    });
  }
  return getAllSections({ includeHidden: true });
}

export async function deleteSection(id) {
  const builtIn = BUILT_IN_SECTIONS.find((s) => s.id === id);
  if (builtIn) {
    // Soft-delete built-in section locally so it can be restored anytime
    const existing = await getSectionById(id);
    await idbPut('librarySections', {
      id,
      isBuiltIn: true,
      title: existing?.title || builtIn.title,
      description: existing?.description || { ar: '', en: '' },
      icon: existing?.icon || 'folder',
      cover: existing?.cover || '',
      category: existing?.category || 'general',
      parentId: null,
      order: existing?.order || 0,
      hidden: true,
      favorite: false,
      deleted: true,
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  } else {
    await idbDelete('librarySections', id);
  }
  return true;
}

export async function restoreDeletedBuiltInSections() {
  const rows = await idbGetAll('librarySections');
  let restored = 0;
  for (const r of rows) {
    if (r.deleted && r.isBuiltIn) {
      await idbPut('librarySections', { ...r, deleted: false, hidden: false, updatedAt: new Date().toISOString().slice(0, 10) });
      restored++;
    }
  }
  return restored;
}

export async function exportSectionsJson() {
  const sections = await getAllSections({ includeHidden: true, includeDeleted: false });
  return {
    app: 'ELECTROFIX',
    type: 'library-sections',
    exportedAt: new Date().toISOString(),
    sections: sections.map(({ pages, ...meta }) => meta)
  };
}

export async function importSectionsJson(payload, mode = 'merge') {
  const list = Array.isArray(payload) ? payload : payload?.sections;
  if (!Array.isArray(list)) throw new Error('Invalid sections JSON format');
  if (mode === 'replace') {
    const existing = await idbGetAll('librarySections');
    for (const r of existing) {
      if (!r.isBuiltIn) await idbDelete('librarySections', r.id);
    }
  }
  let imported = 0;
  for (const rawItem of list) {
    const item = stripDangerousKeys(rawItem);
    if (!item || typeof item !== 'object' || (!item.title?.ar && !item.title?.en && !item.titleAr && !item.titleEn)) continue;
    await saveSection(item);
    imported++;
  }
  return imported;
}

// The original edition is a read-only source for these 21 illustrations.
export const legacySheets=['cove','friends','skills','rescue','forms','guardian','isle','scenes','east','west','legend','oceans','horizon','night','lagoon','foundry','enamel','vapour','dockyard','charms','vista'] as const
export const rescueSheets=['lifeboats','brass','carapace','relief'] as const
export const harbourSheets=[...legacySheets,...rescueSheets,'rainport'] as const
export const voyageSheets=['couriers','kindlers','starcraft','navigators','helmwork','landfall'] as const
export const voyageWidth=416
export const voyageEdition=[...harbourSheets,...voyageSheets] as const
export const coastViews=['firstlight','afterglow','haven'] as const
export const cabinetSheets=['keepsake','brightpins','pendants','shipmounts','homepier'] as const
export const galleryArt=[...coastViews,...cabinetSheets] as const
export const cabinetWidth=640
export const art=[...voyageEdition,...galleryArt] as const

-- The costume sets, the rarity audit, twelve themed loot boxes, and two boxes a week.
-- The app draws these pieces from art-source/chef-template, so release the app first.
-- The plan is in docs/loot-box-themes.md, and the art tests compare it with these rows.

insert into public.cosmetics (id, slot, name, price, starter, distribution, rarity, shape) values
  ('guards-kettle-helm', 'hat', 'Guard’s Kettle Helm', 85, false, 'shop', 'uncommon', 'kettle-helm'),
  ('guards-tabard', 'apron', 'Guard’s Tabard', 85, false, 'shop', 'uncommon', 'guard-tabard'),
  ('pages-feather-cap', 'hat', 'Page’s Feather Cap', 85, false, 'shop', 'uncommon', 'feather-cap'),
  ('pages-doublet', 'apron', 'Page’s Doublet', 85, false, 'shop', 'uncommon', 'page-doublet'),
  ('jesters-cap', 'hat', 'Jester’s Cap', 85, false, 'shop', 'uncommon', 'jester-cap'),
  ('jesters-motley', 'apron', 'Jester’s Motley', 85, false, 'shop', 'uncommon', 'jester-motley'),
  ('elf-rangers-hood', 'hat', 'Elf Ranger’s Hood', 85, false, 'shop', 'uncommon', 'ranger-hood'),
  ('elf-rangers-cloak', 'apron', 'Elf Ranger’s Cloak', 85, false, 'shop', 'uncommon', 'ranger-cloak'),
  ('executioners-hood', 'hat', 'Executioner’s Hood', 85, false, 'shop', 'uncommon', 'executioner-hood'),
  ('executioners-harness', 'apron', 'Executioner’s Harness', 85, false, 'shop', 'uncommon', 'executioner-harness'),
  ('golden-knights-helm', 'hat', 'Golden Knight’s Helm', 170, false, 'shop', 'rare', 'golden-helm'),
  ('golden-knights-armor', 'apron', 'Golden Knight’s Armor', 170, false, 'shop', 'rare', 'golden-armor'),
  ('dark-knights-helm', 'hat', 'Dark Knight’s Helm', 170, false, 'shop', 'rare', 'dark-knights-helm'),
  ('dark-knights-armor', 'apron', 'Dark Knight’s Armor', 170, false, 'shop', 'rare', 'dark-knights-armor'),
  ('royal-crown', 'hat', 'Royal Crown', 375, false, 'crate', 'legendary', 'royal-crown'),
  ('ermine-mantle', 'apron', 'Ermine Mantle', 375, false, 'crate', 'legendary', 'ermine-mantle'),
  ('royal-tiara', 'hat', 'Royal Tiara', 375, false, 'crate', 'legendary', 'royal-tiara'),
  ('jeweled-court-gown', 'apron', 'Jeweled Court Gown', 375, false, 'crate', 'legendary', 'jeweled-court-gown'),
  ('ground-control-headset', 'hat', 'Ground Control Headset', 85, false, 'shop', 'uncommon', 'ground-control-headset'),
  ('ground-control-shirt', 'apron', 'Ground Control Shirt', 85, false, 'shop', 'uncommon', 'ground-control-shirt'),
  ('star-cadet-cap', 'hat', 'Star Cadet Cap', 85, false, 'shop', 'uncommon', 'star-cadet-cap'),
  ('star-cadet-jumpsuit', 'apron', 'Star Cadet Jumpsuit', 85, false, 'shop', 'uncommon', 'star-cadet-jumpsuit'),
  ('little-green-alien-mask', 'hat', 'Little Green Alien Mask', 85, false, 'shop', 'uncommon', 'little-green-alien-mask'),
  ('little-green-alien-suit', 'apron', 'Little Green Alien Suit', 85, false, 'shop', 'uncommon', 'little-green-alien-suit'),
  ('astronaut-helmet', 'hat', 'Astronaut Helmet', 85, false, 'shop', 'uncommon', 'astronaut-helmet'),
  ('astronaut-suit', 'apron', 'Astronaut Suit', 85, false, 'shop', 'uncommon', 'astronaut-suit'),
  ('tin-robot-head', 'hat', 'Tin Robot Head', 85, false, 'shop', 'uncommon', 'tin-robot-head'),
  ('tin-robot-body', 'apron', 'Tin Robot Body', 85, false, 'shop', 'uncommon', 'tin-robot-body'),
  ('three-eyed-ambassador-mask', 'hat', 'Three-Eyed Ambassador Mask', 170, false, 'shop', 'rare', 'three-eyed-ambassador-mask'),
  ('three-eyed-ambassador-robe', 'apron', 'Three-Eyed Ambassador Robe', 170, false, 'shop', 'rare', 'three-eyed-ambassador-robe'),
  ('nebula-voyager-helmet', 'hat', 'Nebula Voyager Helmet', 375, false, 'crate', 'legendary', 'nebula-voyager-helmet'),
  ('nebula-voyager-suit', 'apron', 'Nebula Voyager Suit', 375, false, 'crate', 'legendary', 'nebula-voyager-suit'),
  ('lab-goggles', 'hat', 'Lab Goggles', 85, false, 'shop', 'uncommon', 'lab-goggles'),
  ('lab-coat', 'apron', 'Lab Coat', 85, false, 'shop', 'uncommon', 'lab-coat'),
  ('night-shift-cap', 'hat', 'Night Shift Cap', 85, false, 'shop', 'uncommon', 'night-shift-cap'),
  ('night-shift-coveralls', 'apron', 'Night Shift Coveralls', 85, false, 'shop', 'uncommon', 'night-shift-coveralls'),
  ('hazmat-hood', 'hat', 'Hazmat Hood', 85, false, 'shop', 'uncommon', 'hazmat-hood'),
  ('hazmat-suit', 'apron', 'Hazmat Suit', 85, false, 'shop', 'uncommon', 'hazmat-suit'),
  ('beaker-hat', 'hat', 'Beaker Hat', 85, false, 'shop', 'uncommon', 'beaker-hat'),
  ('test-tube-bandolier', 'apron', 'Test Tube Bandolier', 85, false, 'shop', 'uncommon', 'test-tube-bandolier'),
  ('lightning-coil-hat', 'hat', 'Lightning Coil Hat', 85, false, 'shop', 'uncommon', 'lightning-coil-hat'),
  ('lightning-coil-vest', 'apron', 'Lightning Coil Vest', 85, false, 'shop', 'uncommon', 'lightning-coil-vest'),
  ('stitched-monster-mask', 'hat', 'Stitched Monster Mask', 170, false, 'shop', 'rare', 'stitched-monster-mask'),
  ('stitched-monster-jacket', 'apron', 'Stitched Monster Jacket', 170, false, 'shop', 'rare', 'stitched-monster-jacket'),
  ('glowing-brew-flask', 'hat', 'Glowing Brew Flask', 375, false, 'crate', 'legendary', 'glowing-brew-flask'),
  ('glowing-brew-coat', 'apron', 'Glowing Brew Coat', 375, false, 'crate', 'legendary', 'glowing-brew-coat'),
  ('pasta-reactor-vest', 'apron', 'Pasta Reactor Vest', 170, false, 'shop', 'rare', 'pasta-reactor-vest'),
  ('plasma-globe-helmet', 'hat', 'Plasma Globe Helmet', 375, false, 'crate', 'legendary', 'plasma-globe-helmet'),
  ('storm-coil-suit', 'apron', 'Storm Coil Suit', 375, false, 'crate', 'legendary', 'storm-coil-suit'),
  ('beggars-cap', 'hat', 'Beggar’s Cap', 85, false, 'shop', 'uncommon', 'beggars-cap'),
  ('beggars-robes', 'apron', 'Beggar’s Robes', 85, false, 'shop', 'uncommon', 'beggars-robes'),
  ('laurel-wreath', 'hat', 'Laurel Wreath', 85, false, 'shop', 'uncommon', 'laurel-wreath'),
  ('toga', 'apron', 'Toga', 85, false, 'shop', 'uncommon', 'toga'),
  ('centurions-helm', 'hat', 'Centurion’s Helm', 85, false, 'shop', 'uncommon', 'centurions-helm'),
  ('centurions-armor', 'apron', 'Centurion’s Armor', 85, false, 'shop', 'uncommon', 'centurions-armor'),
  ('steppe-riders-hat', 'hat', 'Steppe Rider’s Hat', 85, false, 'shop', 'uncommon', 'steppe-riders-hat'),
  ('steppe-riders-armor', 'apron', 'Steppe Rider’s Armor', 85, false, 'shop', 'uncommon', 'steppe-riders-armor'),
  ('viking-raiders-helm-and-beard', 'hat', 'Viking Raider’s Helm and Beard', 85, false, 'shop', 'uncommon', 'viking-raiders-helm-and-beard'),
  ('viking-raiders-furs', 'apron', 'Viking Raider’s Furs', 85, false, 'shop', 'uncommon', 'viking-raiders-furs'),
  ('samurais-kabuto', 'hat', 'Samurai’s Kabuto', 170, false, 'shop', 'rare', 'samurais-kabuto'),
  ('samurais-armor', 'apron', 'Samurai’s Armor', 170, false, 'shop', 'rare', 'samurais-armor'),
  ('golden-pharaohs-nemes', 'hat', 'Golden Pharaoh’s Nemes', 375, false, 'crate', 'legendary', 'golden-pharaohs-nemes'),
  ('golden-pharaohs-regalia', 'apron', 'Golden Pharaoh’s Regalia', 375, false, 'crate', 'legendary', 'golden-pharaohs-regalia'),
  ('gladiator-champions-helm', 'hat', 'Gladiator Champion’s Helm', 170, false, 'shop', 'rare', 'gladiator-champions-helm'),
  ('construction-hard-hat', 'hat', 'Construction Hard Hat', 85, false, 'shop', 'uncommon', 'construction-hard-hat'),
  ('construction-vest', 'apron', 'Construction Vest', 85, false, 'shop', 'uncommon', 'construction-vest'),
  ('plumbers-cap', 'hat', 'Plumber’s Cap', 85, false, 'shop', 'uncommon', 'plumbers-cap'),
  ('plumbers-overalls', 'apron', 'Plumber’s Overalls', 85, false, 'shop', 'uncommon', 'plumbers-overalls'),
  ('fry-cooks-paper-hat', 'hat', 'Fry Cook’s Paper Hat', 85, false, 'shop', 'uncommon', 'fry-cooks-paper-hat'),
  ('fry-cooks-uniform', 'apron', 'Fry Cook’s Uniform', 85, false, 'shop', 'uncommon', 'fry-cooks-uniform'),
  ('teachers-book-stack', 'hat', 'Teacher’s Book Stack', 85, false, 'shop', 'uncommon', 'teachers-book-stack'),
  ('teachers-cardigan', 'apron', 'Teacher’s Cardigan', 85, false, 'shop', 'uncommon', 'teachers-cardigan'),
  ('doctors-head-mirror', 'hat', 'Doctor’s Head Mirror', 85, false, 'shop', 'uncommon', 'doctors-head-mirror'),
  ('doctors-coat', 'apron', 'Doctor’s Coat', 85, false, 'shop', 'uncommon', 'doctors-coat'),
  ('miners-lamp-helmet', 'hat', 'Miner’s Lamp Helmet', 85, false, 'shop', 'uncommon', 'miners-lamp-helmet'),
  ('miners-overalls', 'apron', 'Miner’s Overalls', 85, false, 'shop', 'uncommon', 'miners-overalls'),
  ('finance-bros-shades', 'hat', 'Finance Bro’s Shades', 85, false, 'shop', 'uncommon', 'finance-bros-shades'),
  ('finance-bros-fleece-vest', 'apron', 'Finance Bro’s Fleece Vest', 85, false, 'shop', 'uncommon', 'finance-bros-fleece-vest'),
  ('fishers-souwester', 'hat', 'Fisher’s Sou’wester', 85, false, 'shop', 'uncommon', 'fishers-souwester'),
  ('fishers-slicker', 'apron', 'Fisher’s Slicker', 85, false, 'shop', 'uncommon', 'fishers-slicker'),
  ('firefighters-helmet', 'hat', 'Firefighter’s Helmet', 170, false, 'shop', 'rare', 'firefighters-helmet'),
  ('firefighters-coat', 'apron', 'Firefighter’s Coat', 170, false, 'shop', 'rare', 'firefighters-coat'),
  ('commander-in-chefs-top-hat', 'hat', 'Commander in Chef’s Top Hat', 375, false, 'crate', 'legendary', 'commander-in-chefs-top-hat'),
  ('commander-in-chefs-suit', 'apron', 'Commander in Chef’s Suit', 375, false, 'crate', 'legendary', 'commander-in-chefs-suit'),
  ('field-researchers-hat', 'hat', 'Field Researcher’s Hat', 85, false, 'shop', 'uncommon', 'field-researchers-hat'),
  ('field-researchers-vest', 'apron', 'Field Researcher’s Vest', 85, false, 'shop', 'uncommon', 'field-researchers-vest'),
  ('vine-swingers-headband', 'hat', 'Vine Swinger’s Headband', 85, false, 'shop', 'uncommon', 'vine-swingers-headband'),
  ('vine-swingers-leaf-tunic', 'apron', 'Vine Swinger’s Leaf Tunic', 85, false, 'shop', 'uncommon', 'vine-swingers-leaf-tunic'),
  ('archaeologists-fedora', 'hat', 'Archaeologist’s Fedora', 85, false, 'shop', 'uncommon', 'archaeologists-fedora'),
  ('archaeologists-jacket', 'apron', 'Archaeologist’s Jacket', 85, false, 'shop', 'uncommon', 'archaeologists-jacket'),
  ('cavemans-bone', 'hat', 'Caveman’s Bone', 85, false, 'shop', 'uncommon', 'cavemans-bone'),
  ('cavemans-fur-tunic', 'apron', 'Caveman’s Fur Tunic', 85, false, 'shop', 'uncommon', 'cavemans-fur-tunic'),
  ('monkey-hood', 'hat', 'Monkey Hood', 85, false, 'shop', 'uncommon', 'monkey-hood'),
  ('monkey-suit', 'apron', 'Monkey Suit', 85, false, 'shop', 'uncommon', 'monkey-suit'),
  ('toucan-hood', 'hat', 'Toucan Hood', 85, false, 'shop', 'uncommon', 'toucan-hood'),
  ('toucan-suit', 'apron', 'Toucan Suit', 85, false, 'shop', 'uncommon', 'toucan-suit'),
  ('dart-frog-hood', 'hat', 'Dart Frog Hood', 170, false, 'shop', 'rare', 'dart-frog-hood'),
  ('dart-frog-suit', 'apron', 'Dart Frog Suit', 170, false, 'shop', 'rare', 'dart-frog-suit'),
  ('tiger-hood', 'hat', 'Tiger Hood', 170, false, 'shop', 'rare', 'tiger-hood'),
  ('tiger-suit', 'apron', 'Tiger Suit', 170, false, 'shop', 'rare', 'tiger-suit'),
  ('temple-guardians-mask', 'hat', 'Temple Guardian’s Mask', 375, false, 'crate', 'legendary', 'temple-guardians-mask'),
  ('temple-guardians-armor', 'apron', 'Temple Guardian’s Armor', 375, false, 'crate', 'legendary', 'temple-guardians-armor'),
  ('apprentices-hat', 'hat', 'Apprentice’s Hat', 85, false, 'shop', 'uncommon', 'apprentices-hat'),
  ('apprentices-robe', 'apron', 'Apprentice’s Robe', 85, false, 'shop', 'uncommon', 'apprentices-robe'),
  ('herbalists-flower-crown', 'hat', 'Herbalist’s Flower Crown', 85, false, 'shop', 'uncommon', 'herbalists-flower-crown'),
  ('herbalists-cloak', 'apron', 'Herbalist’s Cloak', 85, false, 'shop', 'uncommon', 'herbalists-cloak'),
  ('fire-mages-flame-crown', 'hat', 'Fire Mage’s Flame Crown', 85, false, 'shop', 'uncommon', 'fire-mages-flame-crown'),
  ('fire-mages-robe', 'apron', 'Fire Mage’s Robe', 85, false, 'shop', 'uncommon', 'fire-mages-robe'),
  ('frost-mages-ice-crown', 'hat', 'Frost Mage’s Ice Crown', 85, false, 'shop', 'uncommon', 'frost-mages-ice-crown'),
  ('frost-mages-robe', 'apron', 'Frost Mage’s Robe', 85, false, 'shop', 'uncommon', 'frost-mages-robe'),
  ('moon-druids-antlers', 'hat', 'Moon Druid’s Antlers', 85, false, 'shop', 'uncommon', 'moon-druids-antlers'),
  ('moon-druids-robe', 'apron', 'Moon Druid’s Robe', 85, false, 'shop', 'uncommon', 'moon-druids-robe'),
  ('unicorn-hood', 'hat', 'Unicorn Hood', 85, false, 'shop', 'uncommon', 'unicorn-hood'),
  ('unicorn-suit', 'apron', 'Unicorn Suit', 85, false, 'shop', 'uncommon', 'unicorn-suit'),
  ('phoenix-hood', 'hat', 'Phoenix Hood', 170, false, 'shop', 'rare', 'phoenix-hood'),
  ('phoenix-wings', 'apron', 'Phoenix Wings', 170, false, 'shop', 'rare', 'phoenix-wings'),
  ('dragon-hood', 'hat', 'Dragon Hood', 170, false, 'shop', 'rare', 'dragon-hood'),
  ('dragon-suit', 'apron', 'Dragon Suit', 170, false, 'shop', 'rare', 'dragon-suit'),
  ('starry-wizards-hat', 'hat', 'Starry Wizard’s Hat', 375, false, 'crate', 'legendary', 'starry-wizards-hat'),
  ('starry-wizards-robe', 'apron', 'Starry Wizard’s Robe', 375, false, 'crate', 'legendary', 'starry-wizards-robe'),
  ('corrupted-wizards-hat', 'hat', 'Corrupted Wizard’s Hat', 375, false, 'crate', 'legendary', 'corrupted-wizards-hat'),
  ('corrupted-wizards-robe', 'apron', 'Corrupted Wizard’s Robe', 375, false, 'crate', 'legendary', 'corrupted-wizards-robe'),
  ('patchwork-witchs-hat', 'hat', 'Patchwork Witch’s Hat', 85, false, 'shop', 'uncommon', 'patchwork-witchs-hat'),
  ('patchwork-witchs-dress', 'apron', 'Patchwork Witch’s Dress', 85, false, 'shop', 'uncommon', 'patchwork-witchs-dress'),
  ('jack-o-lantern-head', 'hat', 'Jack-o’-Lantern Head', 85, false, 'shop', 'uncommon', 'jack-o-lantern-head'),
  ('pumpkin-vine-vest', 'apron', 'Pumpkin Vine Vest', 85, false, 'shop', 'uncommon', 'pumpkin-vine-vest'),
  ('candlelit-skull', 'hat', 'Candlelit Skull', 170, false, 'shop', 'rare', 'candlelit-skull'),
  ('skeleton-butlers-tailcoat', 'apron', 'Skeleton Butler’s Tailcoat', 170, false, 'shop', 'rare', 'skeleton-butlers-tailcoat'),
  ('midnight-reapers-hood', 'hat', 'Midnight Reaper’s Hood', 375, false, 'crate', 'legendary', 'midnight-reapers-hood'),
  ('midnight-reapers-robe', 'apron', 'Midnight Reaper’s Robe', 375, false, 'crate', 'legendary', 'midnight-reapers-robe'),
  ('vampire-counts-collar', 'hat', 'Vampire Count’s Collar', 375, false, 'crate', 'legendary', 'vampire-counts-collar'),
  ('vampire-counts-cape', 'apron', 'Vampire Count’s Cape', 375, false, 'crate', 'legendary', 'vampire-counts-cape'),
  ('mummy-wraps', 'hat', 'Mummy Wraps', 85, false, 'shop', 'uncommon', 'mummy-wraps'),
  ('mummy-bandages', 'apron', 'Mummy Bandages', 85, false, 'shop', 'uncommon', 'mummy-bandages'),
  ('black-cat-hood', 'hat', 'Black Cat Hood', 85, false, 'shop', 'uncommon', 'black-cat-hood'),
  ('bone-broth-cauldron-apron', 'apron', 'Bone Broth Cauldron Apron', 85, false, 'shop', 'uncommon', 'bone-broth-cauldron-apron'),
  ('moonlit-werewolf-hood', 'hat', 'Moonlit Werewolf Hood', 170, false, 'shop', 'rare', 'moonlit-werewolf-hood'),
  ('moonlit-werewolf-flannel', 'apron', 'Moonlit Werewolf Flannel', 170, false, 'shop', 'rare', 'moonlit-werewolf-flannel'),
  ('boardwalk-umbrella-hat', 'hat', 'Boardwalk Umbrella Hat', 85, false, 'shop', 'uncommon', 'boardwalk-umbrella-hat'),
  ('boardwalk-snack-tray', 'apron', 'Boardwalk Snack Tray', 85, false, 'shop', 'uncommon', 'boardwalk-snack-tray'),
  ('king-crab-hood', 'hat', 'King Crab Hood', 170, false, 'shop', 'rare', 'king-crab-hood'),
  ('king-crab-suit', 'apron', 'King Crab Suit', 170, false, 'shop', 'rare', 'king-crab-suit'),
  ('sandcastle-crown', 'hat', 'Sandcastle Crown', 375, false, 'crate', 'legendary', 'sandcastle-crown'),
  ('tidemark-armor', 'apron', 'Tidemark Armor', 375, false, 'crate', 'legendary', 'tidemark-armor'),
  ('reef-explorer-wetsuit', 'apron', 'Reef Explorer Wetsuit', 170, false, 'shop', 'rare', 'reef-explorer-wetsuit'),
  ('endless-wave-crown', 'hat', 'Endless Wave Crown', 375, false, 'crate', 'legendary', 'endless-wave-crown'),
  ('endless-summer-wetsuit', 'apron', 'Endless Summer Wetsuit', 375, false, 'crate', 'legendary', 'endless-summer-wetsuit'),
  ('pirate-captains-tricorn', 'hat', 'Pirate Captain’s Tricorn', 85, false, 'shop', 'uncommon', 'pirate-captains-tricorn'),
  ('pirate-captains-coat', 'apron', 'Pirate Captain’s Coat', 85, false, 'shop', 'uncommon', 'pirate-captains-coat'),
  ('sunken-divers-helmet', 'hat', 'Sunken Diver’s Helmet', 85, false, 'shop', 'uncommon', 'sunken-divers-helmet'),
  ('sunken-divers-suit', 'apron', 'Sunken Diver’s Suit', 85, false, 'shop', 'uncommon', 'sunken-divers-suit'),
  ('octopus-chef-hat', 'hat', 'Octopus Chef Hat', 170, false, 'shop', 'rare', 'octopus-chef-hat'),
  ('octopus-chef-suit', 'apron', 'Octopus Chef Suit', 170, false, 'shop', 'rare', 'octopus-chef-suit'),
  ('mimic-chest-hat', 'hat', 'Mimic Chest Hat', 170, false, 'shop', 'rare', 'mimic-chest-hat'),
  ('mimic-hoard-suit', 'apron', 'Mimic Hoard Suit', 170, false, 'shop', 'rare', 'mimic-hoard-suit'),
  ('coral-throne-crown', 'hat', 'Coral Throne Crown', 375, false, 'crate', 'legendary', 'coral-throne-crown'),
  ('coral-throne-regalia', 'apron', 'Coral Throne Regalia', 375, false, 'crate', 'legendary', 'coral-throne-regalia'),
  ('pufferfish-hood', 'hat', 'Pufferfish Hood', 85, false, 'shop', 'uncommon', 'pufferfish-hood'),
  ('pufferfish-suit', 'apron', 'Pufferfish Suit', 85, false, 'shop', 'uncommon', 'pufferfish-suit'),
  ('fishmongers-ice-apron', 'apron', 'Fishmonger’s Ice Apron', 85, false, 'shop', 'uncommon', 'fishmongers-ice-apron'),
  ('cereal-bowl-hat', 'hat', 'Cereal Bowl Hat', 85, false, 'shop', 'uncommon', 'cereal-bowl-hat'),
  ('cereal-box-apron', 'apron', 'Cereal Box Apron', 85, false, 'shop', 'uncommon', 'cereal-box-apron'),
  ('hatching-chick-hat', 'hat', 'Hatching Chick Hat', 85, false, 'shop', 'uncommon', 'hatching-chick-hat'),
  ('sizzling-skillet-suit', 'apron', 'Sizzling Skillet Suit', 85, false, 'shop', 'uncommon', 'sizzling-skillet-suit'),
  ('avocado-hood', 'hat', 'Avocado Hood', 85, false, 'shop', 'uncommon', 'avocado-hood'),
  ('avocado-toast-suit', 'apron', 'Avocado Toast Suit', 85, false, 'shop', 'uncommon', 'avocado-toast-suit'),
  ('pancake-stack-hat', 'hat', 'Pancake Stack Hat', 170, false, 'shop', 'rare', 'pancake-stack-hat'),
  ('syrup-stack-suit', 'apron', 'Syrup Stack Suit', 170, false, 'shop', 'rare', 'syrup-stack-suit'),
  ('buttered-toaster-suit', 'apron', 'Buttered Toaster Suit', 170, false, 'shop', 'rare', 'buttered-toaster-suit'),
  ('golden-rooster-crest', 'hat', 'Golden Rooster Crest', 375, false, 'crate', 'legendary', 'golden-rooster-crest'),
  ('sunrise-rooster-coat', 'apron', 'Sunrise Rooster Coat', 375, false, 'crate', 'legendary', 'sunrise-rooster-coat'),
  ('gumball-machine-hat', 'hat', 'Gumball Machine Hat', 85, false, 'shop', 'uncommon', 'gumball-machine-hat'),
  ('gumball-machine-suit', 'apron', 'Gumball Machine Suit', 85, false, 'shop', 'uncommon', 'gumball-machine-suit'),
  ('triple-scoop-hat', 'hat', 'Triple Scoop Hat', 85, false, 'shop', 'uncommon', 'triple-scoop-hat'),
  ('waffle-cone-suit', 'apron', 'Waffle Cone Suit', 85, false, 'shop', 'uncommon', 'waffle-cone-suit'),
  ('gingerbread-house-hat', 'hat', 'Gingerbread House Hat', 170, false, 'shop', 'rare', 'gingerbread-house-hat'),
  ('gingerbread-bakers-suit', 'apron', 'Gingerbread Baker’s Suit', 170, false, 'shop', 'rare', 'gingerbread-bakers-suit'),
  ('candy-castle-crown', 'hat', 'Candy Castle Crown', 375, false, 'crate', 'legendary', 'candy-castle-crown'),
  ('candy-castle-regalia', 'apron', 'Candy Castle Regalia', 375, false, 'crate', 'legendary', 'candy-castle-regalia'),
  ('cupcake-wrapper-gown', 'apron', 'Cupcake Wrapper Gown', 170, false, 'shop', 'rare', 'cupcake-wrapper-gown'),
  ('chocolate-fountain-hat', 'hat', 'Chocolate Fountain Hat', 375, false, 'crate', 'legendary', 'chocolate-fountain-hat'),
  ('chocolatiers-coat', 'apron', 'Chocolatier’s Coat', 375, false, 'crate', 'legendary', 'chocolatiers-coat'),
  ('pitmaster-smoker-hat', 'hat', 'Pitmaster Smoker Hat', 375, false, 'crate', 'legendary', 'pitmaster-smoker-hat');

-- Plain colors and repeating patterns are Common. A theme starts at Uncommon.
update public.cosmetics as item set
  rarity = audit.rarity,
  price = case audit.rarity when 'common' then 30 when 'uncommon' then 85 when 'rare' then 170 else 375 end
from (values
  ('stitch-pocket-apron-cream-gingham', 'common'),
  ('stitch-pocket-apron-cream-dots', 'common'),
  ('stitch-pocket-apron-cream-stripes', 'common'),
  ('stitch-pocket-apron-berry-gingham', 'common'),
  ('stitch-pocket-apron-berry-dots', 'common'),
  ('stitch-pocket-apron-berry-stripes', 'common'),
  ('stitch-pocket-apron-mint-gingham', 'common'),
  ('stitch-pocket-apron-mint-dots', 'common'),
  ('stitch-pocket-apron-mint-stripes', 'common'),
  ('stitch-pocket-apron-sky-gingham', 'common'),
  ('stitch-pocket-apron-sky-dots', 'common'),
  ('stitch-pocket-apron-sky-stripes', 'common'),
  ('stitch-pocket-apron-lemon-picnic-cream-trim', 'common'),
  ('stitch-pocket-apron-tangerine-bigdots-cream-trim', 'common'),
  ('stitch-pocket-apron-basil-breton-lemon-trim', 'common'),
  ('stitch-pocket-apron-plum-diagonal-berry-trim', 'common'),
  ('stitch-pocket-apron-cocoa-picnic-cream-trim', 'common'),
  ('stitch-pocket-apron-blueberry-bigdots-lemon-trim', 'common'),
  ('stitch-pocket-apron-cream-plain-sky-trim', 'common'),
  ('market-pocket-apron-cream-gingham', 'common'),
  ('market-pocket-apron-cream-dots', 'common'),
  ('market-pocket-apron-cream-stripes', 'common'),
  ('market-pocket-apron-berry-gingham', 'common'),
  ('market-pocket-apron-berry-dots', 'common'),
  ('market-pocket-apron-berry-stripes', 'common'),
  ('market-pocket-apron-mint-gingham', 'common'),
  ('market-pocket-apron-mint-dots', 'common'),
  ('market-pocket-apron-mint-stripes', 'common'),
  ('market-pocket-apron-sky-gingham', 'common'),
  ('market-pocket-apron-sky-dots', 'common'),
  ('market-pocket-apron-sky-stripes', 'common'),
  ('market-pocket-apron-lemon-picnic-cream-trim', 'common'),
  ('market-pocket-apron-tangerine-bigdots-cream-trim', 'common'),
  ('market-pocket-apron-basil-breton-lemon-trim', 'common'),
  ('market-pocket-apron-plum-diagonal-berry-trim', 'common'),
  ('market-pocket-apron-cocoa-picnic-cream-trim', 'common'),
  ('market-pocket-apron-blueberry-bigdots-lemon-trim', 'common'),
  ('market-pocket-apron-cream-plain-sky-trim', 'common'),
  ('apple-hat-cream-gingham', 'common'),
  ('apple-hat-cream-dots', 'common'),
  ('apple-hat-cream-stripes', 'common'),
  ('apple-hat-berry-gingham', 'common'),
  ('apple-hat-berry-dots', 'common'),
  ('apple-hat-berry-stripes', 'common'),
  ('apple-hat-mint-gingham', 'common'),
  ('apple-hat-mint-dots', 'common'),
  ('apple-hat-mint-stripes', 'common'),
  ('apple-hat-sky-gingham', 'common'),
  ('apple-hat-sky-dots', 'common'),
  ('apple-hat-sky-stripes', 'common'),
  ('apple-hat-lemon-picnic-cream-trim', 'common'),
  ('apple-hat-tangerine-bigdots-cream-trim', 'common'),
  ('apple-hat-basil-breton-lemon-trim', 'common'),
  ('apple-hat-plum-diagonal-berry-trim', 'common'),
  ('apple-hat-cocoa-picnic-cream-trim', 'common'),
  ('apple-hat-blueberry-bigdots-lemon-trim', 'common'),
  ('apple-hat-cream-plain-sky-trim', 'common'),
  ('little-lemon-beret-cream-gingham', 'common'),
  ('little-lemon-beret-cream-dots', 'common'),
  ('little-lemon-beret-cream-stripes', 'common'),
  ('little-lemon-beret-berry-gingham', 'common'),
  ('little-lemon-beret-berry-dots', 'common'),
  ('little-lemon-beret-berry-stripes', 'common'),
  ('little-lemon-beret-mint-gingham', 'common'),
  ('little-lemon-beret-mint-dots', 'common'),
  ('little-lemon-beret-mint-stripes', 'common'),
  ('little-lemon-beret-sky-gingham', 'common'),
  ('little-lemon-beret-sky-dots', 'common'),
  ('little-lemon-beret-sky-stripes', 'common'),
  ('little-lemon-beret-lemon-picnic-cream-trim', 'common'),
  ('little-lemon-beret-tangerine-bigdots-cream-trim', 'common'),
  ('little-lemon-beret-basil-breton-lemon-trim', 'common'),
  ('little-lemon-beret-plum-diagonal-berry-trim', 'common'),
  ('little-lemon-beret-cocoa-picnic-cream-trim', 'common'),
  ('little-lemon-beret-blueberry-bigdots-lemon-trim', 'common'),
  ('little-lemon-beret-cream-plain-sky-trim', 'common'),
  ('button-mushroom-cap', 'uncommon'),
  ('sunny-side-beret', 'uncommon'),
  ('steel-stockpot-helmet', 'uncommon'),
  ('gingham-knotted-kerchief', 'common'),
  ('picnic-ruffle-cafe-apron', 'common'),
  ('citrus-slice-beret', 'uncommon'),
  ('citrus-slice-stitch-pocket-apron', 'uncommon'),
  ('strawberry-patch-hat', 'uncommon'),
  ('strawberry-patch-market-pocket-apron', 'uncommon'),
  ('watermelon-mushroom-cap', 'uncommon'),
  ('watermelon-ruffle-cafe-apron', 'uncommon'),
  ('herb-garden-beret', 'uncommon'),
  ('carrot-patch-overalls', 'uncommon'),
  ('heart-patch-stitch-pocket-apron', 'uncommon'),
  ('cat-paw-market-pocket-apron', 'uncommon'),
  ('bunting-stitch-pocket-apron', 'uncommon'),
  ('lace-knotted-kerchief', 'uncommon'),
  ('iron-horned-helmet', 'uncommon'),
  ('copper-colander', 'uncommon'),
  ('leather-rodeo-hat', 'uncommon'),
  ('blacksmith-apron', 'uncommon'),
  ('smokehouse-cap', 'uncommon'),
  ('catch-of-the-day-cap', 'uncommon'),
  ('bone-broth-bandana', 'uncommon'),
  ('sunset-rodeo-hat', 'uncommon'),
  ('sunset-drive-apron', 'uncommon'),
  ('broccoli-camo-overalls', 'uncommon'),
  ('mint-gingham-bucket-hat', 'common'),
  ('burgundy-dots-bucket-hat', 'common'),
  ('blueberry-picnic-bucket-hat', 'common'),
  ('tangerine-breton-bucket-hat', 'common'),
  ('cream-big-dots-bucket-hat', 'common'),
  ('teal-diagonal-bucket-hat', 'common'),
  ('berry-stripes-ribbon-picnic-boater', 'common'),
  ('teal-diagonal-ribbon-picnic-boater', 'common'),
  ('plum-big-dots-ribbon-picnic-boater', 'common'),
  ('cream-stripes-picnic-boater', 'common'),
  ('lemon-gingham-picnic-boater', 'common'),
  ('sky-breton-picnic-boater', 'common'),
  ('tangerine-stripes-cat-ear-cap', 'common'),
  ('cocoa-dots-cat-ear-cap', 'common'),
  ('berry-gingham-cat-ear-cap', 'common'),
  ('plum-big-dots-cat-ear-cap', 'common'),
  ('mint-breton-cat-ear-cap', 'common'),
  ('navy-argyle-cat-ear-cap', 'common'),
  ('bone-houndstooth-chef-coat', 'common'),
  ('sky-stripes-chef-coat', 'common'),
  ('berry-gingham-chef-coat', 'common'),
  ('olive-diagonal-chef-coat', 'common'),
  ('cream-dots-chef-coat', 'common'),
  ('plum-big-dots-chef-coat', 'common'),
  ('blueberry-dots-wrap-apron', 'common'),
  ('teal-diagonal-wrap-apron', 'common'),
  ('berry-big-dots-wrap-apron', 'common'),
  ('cream-stripes-wrap-apron', 'common'),
  ('mint-picnic-wrap-apron', 'common'),
  ('charcoal-breton-wrap-apron', 'common'),
  ('navy-argyle-sweater-vest', 'common'),
  ('burgundy-argyle-sweater-vest', 'common'),
  ('mint-argyle-sweater-vest', 'common'),
  ('tangerine-breton-sweater-vest', 'common'),
  ('sky-big-dots-sweater-vest', 'common'),
  ('cocoa-houndstooth-sweater-vest', 'common'),
  ('duck-ring', 'uncommon'),
  ('coconut-top', 'uncommon')
) as audit (id, rarity)
where item.id = audit.id;

-- These Legendaries were redrawn, and each now has a shape of its own.
update public.cosmetics set shape = id where id in (
  'honey-drip-sunny-side-beret',
  'honey-drip-ruffle-cafe-apron',
  'midnight-snack-mushroom-cap',
  'midnight-snack-overalls',
  'koi-pond-stockpot-helmet',
  'koi-pond-market-pocket-apron',
  'lava-horned-helmet',
  'lava-forge-apron',
  'pitmaster-apron',
  'shark-bite-hood',
  'kraken-overalls'
);

-- The color boxes go off sale. Boxes that cooks saved still open with their own pools.
update private.cosmetic_crates set available = false, position = position + 200 where available;

-- The audit left the Garden Boxes without a Rare to pay, so they get two.
insert into private.cosmetic_crate_loot (crate_id, cosmetic_id)
select crate.id, item.id
from (values ('garden-1'), ('garden-2')) as crate (id)
cross join (values ('dart-frog-hood'), ('dart-frog-suit')) as item (id);

-- Boxes next to each other share a week.
insert into private.cosmetic_crates (id, name, price, available, position) values
  ('castle-1', 'Castle Box', 100, true, 1),
  ('beach-1', 'Beach Day Box', 100, true, 2),
  ('space-1', 'Outer Space Box', 100, true, 3),
  ('breakfast-1', 'Breakfast Box', 100, true, 4),
  ('laboratory-1', 'Laboratory Box', 100, true, 5),
  ('jungle-1', 'Jungle Box', 100, true, 6),
  ('haunted-1', 'Haunted Kitchen Box', 100, true, 7),
  ('sweets-1', 'Sweet Tooth Box', 100, true, 8),
  ('ancient-1', 'Ancient Kingdoms Box', 100, true, 9),
  ('deep-sea-1', 'Deep Sea Box', 100, true, 10),
  ('mystic-1', 'Mystic Box', 100, true, 11),
  ('odd-jobs-1', 'Odd Jobs Box', 100, true, 12);
insert into private.cosmetic_crate_chances (crate_id, rarity, per_thousand)
select crate.id, chance.rarity, chance.per_thousand
from private.cosmetic_crates as crate
cross join (values ('common', 250), ('uncommon', 550), ('rare', 125), ('legendary', 75)) as chance (rarity, per_thousand)
where crate.available;
insert into private.cosmetic_crate_loot (crate_id, cosmetic_id) values
  -- castle
  ('castle-1', 'guards-kettle-helm'),
  ('castle-1', 'guards-tabard'),
  ('castle-1', 'pages-feather-cap'),
  ('castle-1', 'pages-doublet'),
  ('castle-1', 'jesters-cap'),
  ('castle-1', 'jesters-motley'),
  ('castle-1', 'elf-rangers-hood'),
  ('castle-1', 'elf-rangers-cloak'),
  ('castle-1', 'executioners-hood'),
  ('castle-1', 'executioners-harness'),
  ('castle-1', 'golden-knights-helm'),
  ('castle-1', 'golden-knights-armor'),
  ('castle-1', 'dark-knights-helm'),
  ('castle-1', 'dark-knights-armor'),
  ('castle-1', 'royal-crown'),
  ('castle-1', 'ermine-mantle'),
  ('castle-1', 'royal-tiara'),
  ('castle-1', 'jeweled-court-gown'),
  ('castle-1', 'lace-knotted-kerchief'),
  ('castle-1', 'tuxedo-apron'),
  ('castle-1', 'stitch-pocket-apron-cream-dots'),
  ('castle-1', 'market-pocket-apron-cream-dots'),
  ('castle-1', 'apple-hat-cream-dots'),
  ('castle-1', 'little-lemon-beret-cream-dots'),
  ('castle-1', 'cream-dots-chef-coat'),
  ('castle-1', 'berry'),
  ('castle-1', 'berry-knotted-kerchief'),
  ('castle-1', 'berry-ribbon-picnic-boater'),
  ('castle-1', 'picnic-ruffle-cafe-apron'),
  ('castle-1', 'burgundy-dots-bucket-hat'),
  ('castle-1', 'lemon-gingham-picnic-boater'),
  ('castle-1', 'burgundy-chef-coat'),
  ('castle-1', 'berry-big-dots-wrap-apron'),
  ('castle-1', 'burgundy-argyle-sweater-vest'),
  -- beach
  ('beach-1', 'boardwalk-umbrella-hat'),
  ('beach-1', 'boardwalk-snack-tray'),
  ('beach-1', 'king-crab-hood'),
  ('beach-1', 'king-crab-suit'),
  ('beach-1', 'sandcastle-crown'),
  ('beach-1', 'tidemark-armor'),
  ('beach-1', 'reef-explorer-wetsuit'),
  ('beach-1', 'endless-wave-crown'),
  ('beach-1', 'endless-summer-wetsuit'),
  ('beach-1', 'hibiscus-tropical-shirt'),
  ('beach-1', 'pineapple-tropical-shirt'),
  ('beach-1', 'palm-tropical-shirt'),
  ('beach-1', 'flamingo-tropical-shirt'),
  ('beach-1', 'duck-ring'),
  ('beach-1', 'coconut-top'),
  ('beach-1', 'watermelon-mushroom-cap'),
  ('beach-1', 'watermelon-ruffle-cafe-apron'),
  ('beach-1', 'snorkel-set'),
  ('beach-1', 'stitch-pocket-apron-sky-plain'),
  ('beach-1', 'market-pocket-apron-sky-plain'),
  ('beach-1', 'apple-hat-sky-plain'),
  ('beach-1', 'little-lemon-beret-sky-plain'),
  ('beach-1', 'stitch-pocket-apron-cream-plain-sky-trim'),
  ('beach-1', 'market-pocket-apron-cream-plain-sky-trim'),
  ('beach-1', 'apple-hat-cream-plain-sky-trim'),
  ('beach-1', 'little-lemon-beret-cream-plain-sky-trim'),
  ('beach-1', 'melon-bucket-hat'),
  ('beach-1', 'melon-sweater-vest'),
  ('beach-1', 'mint-breton-cat-ear-cap'),
  ('beach-1', 'blueberry-dots-wrap-apron'),
  -- space
  ('space-1', 'ground-control-headset'),
  ('space-1', 'ground-control-shirt'),
  ('space-1', 'star-cadet-cap'),
  ('space-1', 'star-cadet-jumpsuit'),
  ('space-1', 'little-green-alien-mask'),
  ('space-1', 'little-green-alien-suit'),
  ('space-1', 'astronaut-helmet'),
  ('space-1', 'astronaut-suit'),
  ('space-1', 'tin-robot-head'),
  ('space-1', 'tin-robot-body'),
  ('space-1', 'three-eyed-ambassador-mask'),
  ('space-1', 'three-eyed-ambassador-robe'),
  ('space-1', 'nebula-voyager-helmet'),
  ('space-1', 'nebula-voyager-suit'),
  ('space-1', 'arcade-beanie'),
  ('space-1', 'arcade-apron'),
  ('space-1', 'sunset-rodeo-hat'),
  ('space-1', 'sunset-drive-apron'),
  ('space-1', 'midnight-snack-mushroom-cap'),
  ('space-1', 'midnight-snack-overalls'),
  ('space-1', 'stitch-pocket-apron-mint-gingham'),
  ('space-1', 'market-pocket-apron-mint-gingham'),
  ('space-1', 'apple-hat-mint-gingham'),
  ('space-1', 'little-lemon-beret-mint-gingham'),
  ('space-1', 'mint-gingham-bucket-hat'),
  ('space-1', 'stitch-pocket-apron-blueberry-bigdots-lemon-trim'),
  ('space-1', 'market-pocket-apron-blueberry-bigdots-lemon-trim'),
  ('space-1', 'apple-hat-blueberry-bigdots-lemon-trim'),
  ('space-1', 'little-lemon-beret-blueberry-bigdots-lemon-trim'),
  ('space-1', 'navy-bucket-hat'),
  ('space-1', 'navy-ribbon-picnic-boater'),
  ('space-1', 'navy-chef-coat'),
  ('space-1', 'navy-wrap-apron'),
  ('space-1', 'navy-argyle-cat-ear-cap'),
  ('space-1', 'navy-argyle-sweater-vest'),
  -- breakfast
  ('breakfast-1', 'cereal-bowl-hat'),
  ('breakfast-1', 'cereal-box-apron'),
  ('breakfast-1', 'hatching-chick-hat'),
  ('breakfast-1', 'sizzling-skillet-suit'),
  ('breakfast-1', 'avocado-hood'),
  ('breakfast-1', 'avocado-toast-suit'),
  ('breakfast-1', 'pancake-stack-hat'),
  ('breakfast-1', 'syrup-stack-suit'),
  ('breakfast-1', 'buttered-toaster-suit'),
  ('breakfast-1', 'golden-rooster-crest'),
  ('breakfast-1', 'sunrise-rooster-coat'),
  ('breakfast-1', 'fry-cooks-paper-hat'),
  ('breakfast-1', 'fry-cooks-uniform'),
  ('breakfast-1', 'sunny-side-beret'),
  ('breakfast-1', 'steel-stockpot-helmet'),
  ('breakfast-1', 'retro-diner-cap'),
  ('breakfast-1', 'retro-diner-apron'),
  ('breakfast-1', 'butter-pat-stockpot-helmet'),
  ('breakfast-1', 'honey-drip-sunny-side-beret'),
  ('breakfast-1', 'honey-drip-ruffle-cafe-apron'),
  ('breakfast-1', 'stitch-pocket-apron-cream-gingham'),
  ('breakfast-1', 'market-pocket-apron-cream-gingham'),
  ('breakfast-1', 'apple-hat-cream-gingham'),
  ('breakfast-1', 'little-lemon-beret-cream-gingham'),
  ('breakfast-1', 'stitch-pocket-apron-lemon-plain-basil-trim'),
  ('breakfast-1', 'market-pocket-apron-lemon-plain-basil-trim'),
  ('breakfast-1', 'apple-hat-lemon-plain-basil-trim'),
  ('breakfast-1', 'little-lemon-beret-lemon-plain-basil-trim'),
  ('breakfast-1', 'stitch-pocket-apron-lemon-picnic-cream-trim'),
  ('breakfast-1', 'market-pocket-apron-lemon-picnic-cream-trim'),
  ('breakfast-1', 'apple-hat-lemon-picnic-cream-trim'),
  ('breakfast-1', 'little-lemon-beret-lemon-picnic-cream-trim'),
  ('breakfast-1', 'gingham'),
  ('breakfast-1', 'gingham-knotted-kerchief'),
  ('breakfast-1', 'baker'),
  -- laboratory
  ('laboratory-1', 'lab-goggles'),
  ('laboratory-1', 'lab-coat'),
  ('laboratory-1', 'night-shift-cap'),
  ('laboratory-1', 'night-shift-coveralls'),
  ('laboratory-1', 'hazmat-hood'),
  ('laboratory-1', 'hazmat-suit'),
  ('laboratory-1', 'beaker-hat'),
  ('laboratory-1', 'test-tube-bandolier'),
  ('laboratory-1', 'lightning-coil-hat'),
  ('laboratory-1', 'lightning-coil-vest'),
  ('laboratory-1', 'stitched-monster-mask'),
  ('laboratory-1', 'stitched-monster-jacket'),
  ('laboratory-1', 'glowing-brew-flask'),
  ('laboratory-1', 'glowing-brew-coat'),
  ('laboratory-1', 'pasta-reactor-vest'),
  ('laboratory-1', 'plasma-globe-helmet'),
  ('laboratory-1', 'storm-coil-suit'),
  ('laboratory-1', 'hazard-bandana'),
  ('laboratory-1', 'hazard-grill-apron'),
  ('laboratory-1', 'copper-colander'),
  ('laboratory-1', 'spaghetti-colander'),
  ('laboratory-1', 'stitch-pocket-apron-cream-plain'),
  ('laboratory-1', 'market-pocket-apron-cream-plain'),
  ('laboratory-1', 'apple-hat-cream-plain'),
  ('laboratory-1', 'little-lemon-beret-cream-plain'),
  ('laboratory-1', 'stitch-pocket-apron-mint-dots'),
  ('laboratory-1', 'market-pocket-apron-mint-dots'),
  ('laboratory-1', 'apple-hat-mint-dots'),
  ('laboratory-1', 'little-lemon-beret-mint-dots'),
  ('laboratory-1', 'teal-diagonal-bucket-hat'),
  ('laboratory-1', 'teal-diagonal-ribbon-picnic-boater'),
  ('laboratory-1', 'teal-diagonal-wrap-apron'),
  ('laboratory-1', 'bone-houndstooth-chef-coat'),
  ('laboratory-1', 'mint-picnic-wrap-apron'),
  ('laboratory-1', 'teal-sweater-vest'),
  -- jungle
  ('jungle-1', 'field-researchers-hat'),
  ('jungle-1', 'field-researchers-vest'),
  ('jungle-1', 'vine-swingers-headband'),
  ('jungle-1', 'vine-swingers-leaf-tunic'),
  ('jungle-1', 'archaeologists-fedora'),
  ('jungle-1', 'archaeologists-jacket'),
  ('jungle-1', 'cavemans-bone'),
  ('jungle-1', 'cavemans-fur-tunic'),
  ('jungle-1', 'monkey-hood'),
  ('jungle-1', 'monkey-suit'),
  ('jungle-1', 'toucan-hood'),
  ('jungle-1', 'toucan-suit'),
  ('jungle-1', 'dart-frog-hood'),
  ('jungle-1', 'dart-frog-suit'),
  ('jungle-1', 'tiger-hood'),
  ('jungle-1', 'tiger-suit'),
  ('jungle-1', 'temple-guardians-mask'),
  ('jungle-1', 'temple-guardians-armor'),
  ('jungle-1', 'broccoli-camo-overalls'),
  ('jungle-1', 'koi-pond-stockpot-helmet'),
  ('jungle-1', 'koi-pond-market-pocket-apron'),
  ('jungle-1', 'stitch-pocket-apron-mint-plain'),
  ('jungle-1', 'market-pocket-apron-mint-plain'),
  ('jungle-1', 'apple-hat-mint-plain'),
  ('jungle-1', 'little-lemon-beret-mint-plain'),
  ('jungle-1', 'stitch-pocket-apron-basil-breton-lemon-trim'),
  ('jungle-1', 'market-pocket-apron-basil-breton-lemon-trim'),
  ('jungle-1', 'apple-hat-basil-breton-lemon-trim'),
  ('jungle-1', 'little-lemon-beret-basil-breton-lemon-trim'),
  ('jungle-1', 'olive-bucket-hat'),
  ('jungle-1', 'olive-sweater-vest'),
  ('jungle-1', 'basil-ribbon-picnic-boater'),
  ('jungle-1', 'basil-wrap-apron'),
  ('jungle-1', 'olive-diagonal-chef-coat'),
  -- haunted
  ('haunted-1', 'patchwork-witchs-hat'),
  ('haunted-1', 'patchwork-witchs-dress'),
  ('haunted-1', 'jack-o-lantern-head'),
  ('haunted-1', 'pumpkin-vine-vest'),
  ('haunted-1', 'candlelit-skull'),
  ('haunted-1', 'skeleton-butlers-tailcoat'),
  ('haunted-1', 'midnight-reapers-hood'),
  ('haunted-1', 'midnight-reapers-robe'),
  ('haunted-1', 'vampire-counts-collar'),
  ('haunted-1', 'vampire-counts-cape'),
  ('haunted-1', 'mummy-wraps'),
  ('haunted-1', 'mummy-bandages'),
  ('haunted-1', 'black-cat-hood'),
  ('haunted-1', 'bone-broth-cauldron-apron'),
  ('haunted-1', 'moonlit-werewolf-hood'),
  ('haunted-1', 'moonlit-werewolf-flannel'),
  ('haunted-1', 'button-mushroom-cap'),
  ('haunted-1', 'cat-paw-market-pocket-apron'),
  ('haunted-1', 'bone-broth-bandana'),
  ('haunted-1', 'stitch-pocket-apron-cream-stripes'),
  ('haunted-1', 'market-pocket-apron-cream-stripes'),
  ('haunted-1', 'apple-hat-cream-stripes'),
  ('haunted-1', 'little-lemon-beret-cream-stripes'),
  ('haunted-1', 'cream-stripes-picnic-boater'),
  ('haunted-1', 'cream-stripes-wrap-apron'),
  ('haunted-1', 'strawberry'),
  ('haunted-1', 'bandana'),
  ('haunted-1', 'lemon-bucket-hat'),
  ('haunted-1', 'cream-big-dots-bucket-hat'),
  ('haunted-1', 'cream-cat-ear-cap'),
  ('haunted-1', 'slate-cat-ear-cap'),
  ('haunted-1', 'charcoal-breton-wrap-apron'),
  -- sweets
  ('sweets-1', 'gumball-machine-hat'),
  ('sweets-1', 'gumball-machine-suit'),
  ('sweets-1', 'triple-scoop-hat'),
  ('sweets-1', 'waffle-cone-suit'),
  ('sweets-1', 'gingerbread-house-hat'),
  ('sweets-1', 'gingerbread-bakers-suit'),
  ('sweets-1', 'candy-castle-crown'),
  ('sweets-1', 'candy-castle-regalia'),
  ('sweets-1', 'cupcake-wrapper-gown'),
  ('sweets-1', 'chocolate-fountain-hat'),
  ('sweets-1', 'chocolatiers-coat'),
  ('sweets-1', 'strawberry-patch-hat'),
  ('sweets-1', 'strawberry-patch-market-pocket-apron'),
  ('sweets-1', 'citrus-slice-beret'),
  ('sweets-1', 'citrus-slice-stitch-pocket-apron'),
  ('sweets-1', 'heart-patch-stitch-pocket-apron'),
  ('sweets-1', 'bunting-stitch-pocket-apron'),
  ('sweets-1', 'cupcake-cap'),
  ('sweets-1', 'stitch-pocket-apron-berry-gingham'),
  ('sweets-1', 'market-pocket-apron-berry-gingham'),
  ('sweets-1', 'apple-hat-berry-gingham'),
  ('sweets-1', 'little-lemon-beret-berry-gingham'),
  ('sweets-1', 'berry-gingham-cat-ear-cap'),
  ('sweets-1', 'berry-gingham-chef-coat'),
  ('sweets-1', 'stitch-pocket-apron-berry-stripes'),
  ('sweets-1', 'market-pocket-apron-berry-stripes'),
  ('sweets-1', 'apple-hat-berry-stripes'),
  ('sweets-1', 'little-lemon-beret-berry-stripes'),
  ('sweets-1', 'berry-stripes-ribbon-picnic-boater'),
  ('sweets-1', 'stitch-pocket-apron-berry-plain'),
  ('sweets-1', 'market-pocket-apron-berry-plain'),
  ('sweets-1', 'apple-hat-berry-plain'),
  ('sweets-1', 'little-lemon-beret-berry-plain'),
  -- ancient
  ('ancient-1', 'beggars-cap'),
  ('ancient-1', 'beggars-robes'),
  ('ancient-1', 'laurel-wreath'),
  ('ancient-1', 'toga'),
  ('ancient-1', 'centurions-helm'),
  ('ancient-1', 'centurions-armor'),
  ('ancient-1', 'steppe-riders-hat'),
  ('ancient-1', 'steppe-riders-armor'),
  ('ancient-1', 'viking-raiders-helm-and-beard'),
  ('ancient-1', 'viking-raiders-furs'),
  ('ancient-1', 'samurais-kabuto'),
  ('ancient-1', 'samurais-armor'),
  ('ancient-1', 'golden-pharaohs-nemes'),
  ('ancient-1', 'golden-pharaohs-regalia'),
  ('ancient-1', 'gladiator-champions-helm'),
  ('ancient-1', 'iron-horned-helmet'),
  ('ancient-1', 'blacksmith-apron'),
  ('ancient-1', 'six-pack-apron'),
  ('ancient-1', 'lava-horned-helmet'),
  ('ancient-1', 'lava-forge-apron'),
  ('ancient-1', 'stitch-pocket-apron-berry-dots'),
  ('ancient-1', 'market-pocket-apron-berry-dots'),
  ('ancient-1', 'apple-hat-berry-dots'),
  ('ancient-1', 'little-lemon-beret-berry-dots'),
  ('ancient-1', 'stitch-pocket-apron-cocoa-picnic-cream-trim'),
  ('ancient-1', 'market-pocket-apron-cocoa-picnic-cream-trim'),
  ('ancient-1', 'apple-hat-cocoa-picnic-cream-trim'),
  ('ancient-1', 'little-lemon-beret-cocoa-picnic-cream-trim'),
  ('ancient-1', 'cocoa'),
  ('ancient-1', 'blueberry-picnic-bucket-hat'),
  ('ancient-1', 'tangerine-stripes-cat-ear-cap'),
  ('ancient-1', 'cocoa-dots-cat-ear-cap'),
  ('ancient-1', 'rust-wrap-apron'),
  ('ancient-1', 'mustard-sweater-vest'),
  ('ancient-1', 'cocoa-houndstooth-sweater-vest'),
  -- deep-sea
  ('deep-sea-1', 'pirate-captains-tricorn'),
  ('deep-sea-1', 'pirate-captains-coat'),
  ('deep-sea-1', 'sunken-divers-helmet'),
  ('deep-sea-1', 'sunken-divers-suit'),
  ('deep-sea-1', 'octopus-chef-hat'),
  ('deep-sea-1', 'octopus-chef-suit'),
  ('deep-sea-1', 'mimic-chest-hat'),
  ('deep-sea-1', 'mimic-hoard-suit'),
  ('deep-sea-1', 'coral-throne-crown'),
  ('deep-sea-1', 'coral-throne-regalia'),
  ('deep-sea-1', 'pufferfish-hood'),
  ('deep-sea-1', 'pufferfish-suit'),
  ('deep-sea-1', 'fishmongers-ice-apron'),
  ('deep-sea-1', 'fishers-souwester'),
  ('deep-sea-1', 'fishers-slicker'),
  ('deep-sea-1', 'catch-of-the-day-cap'),
  ('deep-sea-1', 'shark-bite-hood'),
  ('deep-sea-1', 'kraken-overalls'),
  ('deep-sea-1', 'stitch-pocket-apron-sky-stripes'),
  ('deep-sea-1', 'market-pocket-apron-sky-stripes'),
  ('deep-sea-1', 'apple-hat-sky-stripes'),
  ('deep-sea-1', 'little-lemon-beret-sky-stripes'),
  ('deep-sea-1', 'sky-stripes-chef-coat'),
  ('deep-sea-1', 'stitch-pocket-apron-sky-gingham'),
  ('deep-sea-1', 'market-pocket-apron-sky-gingham'),
  ('deep-sea-1', 'apple-hat-sky-gingham'),
  ('deep-sea-1', 'little-lemon-beret-sky-gingham'),
  ('deep-sea-1', 'stitch-pocket-apron-sky-dots'),
  ('deep-sea-1', 'market-pocket-apron-sky-dots'),
  ('deep-sea-1', 'apple-hat-sky-dots'),
  ('deep-sea-1', 'little-lemon-beret-sky-dots'),
  ('deep-sea-1', 'sky-breton-picnic-boater'),
  ('deep-sea-1', 'sky-big-dots-sweater-vest'),
  -- mystic
  ('mystic-1', 'apprentices-hat'),
  ('mystic-1', 'apprentices-robe'),
  ('mystic-1', 'herbalists-flower-crown'),
  ('mystic-1', 'herbalists-cloak'),
  ('mystic-1', 'fire-mages-flame-crown'),
  ('mystic-1', 'fire-mages-robe'),
  ('mystic-1', 'frost-mages-ice-crown'),
  ('mystic-1', 'frost-mages-robe'),
  ('mystic-1', 'moon-druids-antlers'),
  ('mystic-1', 'moon-druids-robe'),
  ('mystic-1', 'unicorn-hood'),
  ('mystic-1', 'unicorn-suit'),
  ('mystic-1', 'phoenix-hood'),
  ('mystic-1', 'phoenix-wings'),
  ('mystic-1', 'dragon-hood'),
  ('mystic-1', 'dragon-suit'),
  ('mystic-1', 'starry-wizards-hat'),
  ('mystic-1', 'starry-wizards-robe'),
  ('mystic-1', 'corrupted-wizards-hat'),
  ('mystic-1', 'corrupted-wizards-robe'),
  ('mystic-1', 'herb-garden-beret'),
  ('mystic-1', 'carrot-patch-overalls'),
  ('mystic-1', 'stitch-pocket-apron-mint-stripes'),
  ('mystic-1', 'market-pocket-apron-mint-stripes'),
  ('mystic-1', 'apple-hat-mint-stripes'),
  ('mystic-1', 'little-lemon-beret-mint-stripes'),
  ('mystic-1', 'stitch-pocket-apron-plum-diagonal-berry-trim'),
  ('mystic-1', 'market-pocket-apron-plum-diagonal-berry-trim'),
  ('mystic-1', 'apple-hat-plum-diagonal-berry-trim'),
  ('mystic-1', 'little-lemon-beret-plum-diagonal-berry-trim'),
  ('mystic-1', 'plum-big-dots-ribbon-picnic-boater'),
  ('mystic-1', 'plum-big-dots-cat-ear-cap'),
  ('mystic-1', 'plum-big-dots-chef-coat'),
  ('mystic-1', 'plum-wrap-apron'),
  ('mystic-1', 'mint-argyle-sweater-vest'),
  -- odd-jobs
  ('odd-jobs-1', 'construction-hard-hat'),
  ('odd-jobs-1', 'construction-vest'),
  ('odd-jobs-1', 'plumbers-cap'),
  ('odd-jobs-1', 'plumbers-overalls'),
  ('odd-jobs-1', 'teachers-book-stack'),
  ('odd-jobs-1', 'teachers-cardigan'),
  ('odd-jobs-1', 'doctors-head-mirror'),
  ('odd-jobs-1', 'doctors-coat'),
  ('odd-jobs-1', 'miners-lamp-helmet'),
  ('odd-jobs-1', 'miners-overalls'),
  ('odd-jobs-1', 'finance-bros-shades'),
  ('odd-jobs-1', 'finance-bros-fleece-vest'),
  ('odd-jobs-1', 'firefighters-helmet'),
  ('odd-jobs-1', 'firefighters-coat'),
  ('odd-jobs-1', 'commander-in-chefs-top-hat'),
  ('odd-jobs-1', 'commander-in-chefs-suit'),
  ('odd-jobs-1', 'pitmaster-smoker-hat'),
  ('odd-jobs-1', 'lumberjack-beanie'),
  ('odd-jobs-1', 'lumberjack-vest'),
  ('odd-jobs-1', 'smokehouse-cap'),
  ('odd-jobs-1', 'leather-rodeo-hat'),
  ('odd-jobs-1', 'rib-rack-apron'),
  ('odd-jobs-1', 'race-day-overalls'),
  ('odd-jobs-1', 'road-hog-vest'),
  ('odd-jobs-1', 'pitmaster-apron'),
  ('odd-jobs-1', 'stitch-pocket-apron-tangerine-bigdots-cream-trim'),
  ('odd-jobs-1', 'market-pocket-apron-tangerine-bigdots-cream-trim'),
  ('odd-jobs-1', 'apple-hat-tangerine-bigdots-cream-trim'),
  ('odd-jobs-1', 'little-lemon-beret-tangerine-bigdots-cream-trim'),
  ('odd-jobs-1', 'mint'),
  ('odd-jobs-1', 'mint-toque'),
  ('odd-jobs-1', 'mint-chef-coat'),
  ('odd-jobs-1', 'tangerine-ruffle-cafe-apron'),
  ('odd-jobs-1', 'tangerine-ribbon-picnic-boater'),
  ('odd-jobs-1', 'tangerine-cat-ear-cap'),
  ('odd-jobs-1', 'tangerine-breton-bucket-hat'),
  ('odd-jobs-1', 'tangerine-breton-sweater-vest'),
  ('odd-jobs-1', 'charcoal-cat-ear-cap'),
  ('odd-jobs-1', 'charcoal-chef-coat'),
  ('odd-jobs-1', 'denim-kitchen-overalls');

-- Two boxes a week ----------------------------------------------------------

alter table private.crate_weeks
  add column place smallint not null default 1 check (place in (1, 2)),
  drop constraint crate_weeks_pkey,
  add primary key (week_start, place),
  add unique (week_start, crate_id);

-- An admin can now pick one box or two.
alter table private.shop_week_picks drop constraint shop_week_picks_crate_id_fkey;
alter table private.shop_week_picks alter column crate_id type text[]
  using case when crate_id is not null then array[crate_id] end;
alter table private.shop_week_picks rename column crate_id to crate_ids;
alter table private.shop_week_picks add check (cardinality(crate_ids) between 1 and 2);

-- Boxes take turns: never sold first, then the ones sold longest ago.
drop function private.rotation_crate(date);
create function private.rotation_crates(p_week_start date) returns text[]
language plpgsql volatile set search_path = ''
as $$
begin
  if not exists (select 1 from private.crate_weeks where week_start = p_week_start) then
    insert into private.crate_weeks (week_start, crate_id, place)
    select p_week_start, crate.id, row_number() over (order by last.week nulls first, crate.position)
    from private.cosmetic_crates as crate
    left join lateral (
      select max(week_start) as week from private.crate_weeks
      where crate_id = crate.id and week_start < p_week_start
    ) as last on true
    where private.crate_ready(crate.id)
    order by last.week nulls first, crate.position
    limit 2
    on conflict do nothing;
  end if;
  return (
    select coalesce(array_agg(crate_id order by place), '{}') from private.crate_weeks where week_start = p_week_start
  );
end;
$$;

drop function private.crate_for_week(date);
create function private.crates_for_week(p_week_start date) returns text[]
language plpgsql volatile set search_path = ''
as $$
declare
  picks text[];
begin
  -- A picked box that was retired since drops out.
  select array_agg(box.id order by box.place) into picks
  from private.shop_week_picks as pick, unnest(pick.crate_ids) with ordinality as box (id, place)
  where pick.week_start = p_week_start and private.crate_ready(box.id);
  return coalesce(picks, private.rotation_crates(p_week_start));
end;
$$;

-- The same six weekly pieces as before, now kept out of both of the week's boxes.
create or replace function private.rotation_stock(p_week_start date) returns text[]
language plpgsql volatile set search_path = ''
as $$
declare
  boxes text[];
  turn record;
  chosen text;
begin
  if not exists (select 1 from private.shop_offers where week_start = p_week_start) then
    perform pg_advisory_xact_lock(hashtextextended('shop-offers', 0));
    -- Someone else may have filled the week while this call waited.
    if not exists (select 1 from private.shop_offers where week_start = p_week_start) then
      boxes := private.crates_for_week(p_week_start);
      for turn in
        select rarity, slot from unnest(array['rare', 'common', 'uncommon']) with ordinality as rarities (rarity, place)
        cross join unnest(array['hat', 'apron']) as slot
        order by place, slot
      loop
        select item.id into chosen
        from public.cosmetics as item
        left join lateral (
          select max(offer.week_start) as week from private.shop_offers as offer
          where offer.cosmetic_id = item.id and offer.week_start < p_week_start
        ) as last on true
        where item.rarity = turn.rarity and item.slot = turn.slot
          and not item.starter and item.distribution = 'shop'
          and not exists (
            select 1 from private.cosmetic_crate_loot where crate_id = any(boxes) and cosmetic_id = item.id
          )
          and (
            select count(*) from private.shop_offers as offer
            join public.cosmetics as other on other.id = offer.cosmetic_id
            where offer.week_start = p_week_start and other.shape = item.shape
          ) < 2
        order by last.week nulls first, md5(item.id), item.id
        limit 1;
        if found then
          insert into private.shop_offers (week_start, cosmetic_id) values (p_week_start, chosen);
        end if;
      end loop;
    end if;
  end if;
  return (
    select coalesce(array_agg(item.id order by item.price, item.slot desc, item.id), '{}')
    from private.shop_offers as offer
    join public.cosmetics as item on item.id = offer.cosmetic_id
    where offer.week_start = p_week_start
  );
end;
$$;

create or replace function private.purchase_crate(p_cook uuid, p_crate_id text, p_request_id uuid) returns void
language plpgsql set search_path = ''
as $$
declare
  sold text;
  cost integer;
begin
  if p_request_id is null then raise exception 'request_required' using errcode = '22023'; end if;
  select crate_id into sold from private.cosmetic_crate_purchases where user_id = p_cook and request_id = p_request_id;
  if found then
    if sold is distinct from p_crate_id then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
    return;
  end if;
  if not coalesce(p_crate_id = any(private.crates_for_week(private.shop_week_at(now()))), false)
    or not coalesce(private.crate_ready(p_crate_id), false) then
    raise exception 'crate_unavailable' using errcode = '22023';
  end if;
  select price into strict cost from private.cosmetic_crates where id = p_crate_id for share;
  perform private.apply_crumb_event(p_cook, 'crate', p_request_id::text, -cost * 100);
  insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id)
  values (p_cook, p_request_id, p_crate_id);
end;
$$;

-- This week's boxes with every chance and every piece.
drop function public.weekly_crate();
create function public.weekly_crates() returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  boxes text[];
begin
  perform private.require_cook();
  boxes := private.crates_for_week(private.shop_week_at(now()));
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', crate.id, 'name', crate.name, 'price', crate.price,
      'chances', (
        select jsonb_agg(jsonb_build_object(
          'rarity', chance.rarity,
          'per_thousand', chance.per_thousand,
          'items', (
            select jsonb_agg(item.id order by item.id)
            from private.cosmetic_crate_loot as loot
            join public.cosmetics as item on item.id = loot.cosmetic_id
            where loot.crate_id = crate.id and item.rarity = chance.rarity and not item.starter
          )
        ) order by array_position(array['common', 'uncommon', 'rare', 'legendary'], chance.rarity))
        from private.cosmetic_crate_chances as chance where chance.crate_id = crate.id
      )
    ) order by array_position(boxes, crate.id)), '[]'::jsonb)
    from private.cosmetic_crates as crate where crate.id = any(boxes) and private.crate_ready(crate.id)
  );
end;
$$;

create or replace function public.admin_shop() returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  week date := private.shop_week_at(now());
  month date := private.shop_month_at(now());
  auto_pieces text[];
  auto_crates text[];
  auto_set text;
begin
  perform private.require_admin();
  -- The rotation settles first, so its history is the same with or without picks.
  auto_crates := private.rotation_crates(week);
  auto_pieces := private.rotation_stock(week);
  auto_set := private.rotation_set(month);
  return jsonb_build_object(
    'week_start', week,
    'week_ends_at', (week + interval '7 days') at time zone 'America/Chicago',
    'month_start', month,
    'month_ends_at', (month + interval '1 month') at time zone 'America/Chicago',
    'auto', jsonb_build_object('pieces', to_jsonb(auto_pieces), 'boxes', to_jsonb(auto_crates), 'set', auto_set),
    'picked', jsonb_build_object(
      'pieces', (select to_jsonb(cosmetic_ids) from private.shop_week_picks where week_start = week),
      'boxes', (select to_jsonb(crate_ids) from private.shop_week_picks where week_start = week),
      'set', (select set_id from private.shop_month_picks where month_start = month)
    ),
    -- The same turns as rotation_crates and rotation_set.
    'next_boxes', (
      select coalesce(jsonb_agg(crate.id order by last.week nulls first, crate.position), '[]'::jsonb)
      from private.cosmetic_crates as crate
      left join lateral (
        select max(week_start) as week from private.crate_weeks where crate_id = crate.id and week_start <= week
      ) as last on true
      where private.crate_ready(crate.id)
    ),
    'next_sets', (
      select coalesce(jsonb_agg(item_set.id order by last.month nulls first, item_set.position), '[]'::jsonb)
      from private.legendary_sets as item_set
      left join lateral (
        select max(month_start) as month from private.legendary_months where set_id = item_set.id and month_start <= month
      ) as last on true
    )
  );
end;
$$;

-- An empty list of boxes is refused. Null goes back to the automatic pair.
drop function public.admin_save_shop(date, date, text[], text, text);
create function public.admin_save_shop(
  p_week_start date, p_month_start date, p_pieces text[], p_box_ids text[], p_set_id text
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  if p_week_start is distinct from private.shop_week_at(now()) or p_month_start is distinct from private.shop_month_at(now()) then
    raise exception 'shop_rolled_over' using errcode = '22023';
  end if;
  if p_pieces is not null and (
    cardinality(p_pieces) not between 1 and 12
    or (select count(*) from public.cosmetics where id = any(p_pieces) and not starter) <> cardinality(p_pieces)
  ) then
    raise exception 'invalid_pieces' using errcode = '22023';
  end if;
  if p_box_ids is not null and (
    cardinality(p_box_ids) not between 1 and 2
    or (select count(*) from private.cosmetic_crates where id = any(p_box_ids) and private.crate_ready(id)) <> cardinality(p_box_ids)
  ) then
    raise exception 'invalid_box' using errcode = '22023';
  end if;
  if p_set_id is not null and not exists (select 1 from private.legendary_sets where id = p_set_id) then
    raise exception 'invalid_set' using errcode = '22023';
  end if;
  perform private.rotation_crates(p_week_start), private.rotation_stock(p_week_start), private.rotation_set(p_month_start);

  insert into private.shop_week_picks (week_start, cosmetic_ids, crate_ids) values (p_week_start, p_pieces, p_box_ids)
  on conflict (week_start) do update set cosmetic_ids = excluded.cosmetic_ids, crate_ids = excluded.crate_ids;
  if p_set_id is null then
    delete from private.shop_month_picks where month_start = p_month_start;
  else
    insert into private.shop_month_picks (month_start, set_id) values (p_month_start, p_set_id)
    on conflict (month_start) do update set set_id = excluded.set_id;
  end if;
end;
$$;

revoke execute on function private.rotation_crates(date), private.crates_for_week(date), public.weekly_crates(),
  public.admin_save_shop(date, date, text[], text[], text) from public, anon;
grant execute on function public.weekly_crates(), public.admin_save_shop(date, date, text[], text[], text) to authenticated;

-- Nobody is playing yet, so this week is picked again under the new rules.
delete from private.crate_weeks where week_start >= private.shop_week_at(now());
delete from private.shop_offers where week_start >= private.shop_week_at(now());

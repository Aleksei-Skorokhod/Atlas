// Границы карты для ограничения перемещения (север/юг до 85 градусов, запад/восток расширены для прокрутки)
const bounds = L.latLngBounds(L.latLng(-85, -100000), L.latLng(85, 100000));

// Инициализация карты Leaflet
const map = L.map('map', {
  center: [20, 0],
  zoom: 3,
  minZoom: 3,
  maxZoom: 18,
  zoomControl: true,
  maxBounds: bounds,
  maxBoundsViscosity: 1.0
});

// 1. Базовый слой: Стандартная карта (OpenStreetMap)
const standardTile = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});
// Для стандартной карты создаем группу (пока только тайлы)
const standardGroup = L.layerGroup([standardTile]);

// 2. Слой: Реки и водоёмы (Esri World Ocean Base + демо-маркеры крупных водоемов)
const riversTile = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 13,
  attribution: 'Tiles &copy; Esri &mdash; Sources: GEBCO, NOAA, CHS, OSU, UNH, International Hydrographic Organization'
});
const riverMarkers = [
  L.marker([-3.16, -60.03]).bindPopup('<b>Река Амазонка</b><br>Самая полноводная река в мире, протекающая по Южной Америке.'),
  L.marker([30.04, 31.23]).bindPopup('<b>Река Нил</b><br>Одна из длиннейших речных систем мира, текущая на север Африки.'),
  L.marker([11.35, 142.2]).bindPopup('<b>Марианский жёлоб</b><br>Самая глубокая океаническая впадина на планете (~11 022 м).')
];
const riversGroup = L.layerGroup([riversTile, ...riverMarkers]);

// 3. Слой: Климатические зоны (Esri World Imagery (Спутник) + демо-маркеры экстремального климата)
const climateTile = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 19,
  attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
});
const climateMarkers = [
  L.marker([23.8, 11.3]).bindPopup('<b>Пустыня Сахара</b><br>Самая большая жаркая пустыня на Земле.'),
  L.marker([-78.46, 106.83]).bindPopup('<b>Станция Восток</b><br>Антарктическая научная станция, где зафиксирован температурный минимум -89.2°C.'),
  L.marker([25.27, 91.58]).bindPopup('<b>Черапунджи</b><br>Одно из самых дождливых и влажных мест на планете.')
];
const climateGroup = L.layerGroup([climateTile, ...climateMarkers]);

// 4. Слой: Полезные ископаемые (CartoDB Dark Matter + демо-маркеры крупнейших рудников)
const mineralsTile = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  maxZoom: 20,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
});
const mineralMarkers = [
  L.marker([62.53, 113.98]).bindPopup('<b>Кимберлитовая трубка "Мир"</b><br>Один из крупнейших в мире карьеров по добыче алмазов (Якутия, Россия).'),
  L.marker([-26.2, 28.0]).bindPopup('<b>Витватерсранд</b><br>Уникальное по масштабам месторождение золота в ЮАР.'),
  L.marker([-22.3, -68.9]).bindPopup('<b>Чукикамата</b><br>Самый большой в мире открытый медный рудник в Чили.')
];
const mineralsGroup = L.layerGroup([mineralsTile, ...mineralMarkers]);

// Объект с доступными слоями
const layers = {
  standard: standardGroup,
  rivers: riversGroup,
  climate: climateGroup,
  minerals: mineralsGroup
};

// Переменная для хранения текущего активного слоя
let activeLayer = null;

// Функция для смены активного слоя
function switchLayer(layerKey) {
  // Если есть активный слой, полностью удаляем его с карты
  if (activeLayer) {
    map.removeLayer(activeLayer);
  }
  
  // Получаем выбранный слой
  activeLayer = layers[layerKey];
  
  // Добавляем выбранный слой на карту
  if (activeLayer) {
    map.addLayer(activeLayer);
  }
  
  // Обновляем текст в статус-панели под списком
  const selectElement = document.getElementById('layerSelect');
  const selectedOptionText = selectElement.options[selectElement.selectedIndex].text;
  document.getElementById('activeLayerStatus').textContent = `Активен: ${selectedOptionText}`;
}

// При инициализации устанавливаем стандартный слой
switchLayer('standard');

// Вешаем обработчик события смены значения в выпадающем списке
document.getElementById('layerSelect').addEventListener('change', (e) => {
  switchLayer(e.target.value);
});

// Дополнительное принудительное ограничение перемещения по вертикали (север / юг)
map.on('drag', () => {
  map.panInsideBounds(bounds, { animate: false });
});

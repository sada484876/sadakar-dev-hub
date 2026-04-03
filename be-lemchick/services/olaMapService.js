const axios = require('axios');

exports.getAddressFromCoordinates = async function (lat, lng) {
  try {
    const response = await axios.get('https://api.olamaps.io/places/v1/reverse-geocode', {
      params: {
        latlng: lat + ',' + lng,
        api_key: 'fUHWaBXykLoE9H39Rb92WwWDVQoGxI7ndbPYlQx8'
      }
    });
    if (response.data.results && response.data.results[0].formatted_address) {
      return response.data.results[0].formatted_address;
    } else {
      console.log('No address found for the given coordinates.');
      return null;
    }
  } catch (error) {
    console.error('Error during reverse geocoding:', error.message);
    throw error;
  }
};


exports.getCoordinatesFromAddress = async function (addressId) {
  try {
    const response = await axios.get('https://api.olamaps.io/places/v1/geocode', {
      params: {
        address: addressId,
        api_key: 'fUHWaBXykLoE9H39Rb92WwWDVQoGxI7ndbPYlQx8'
      },
    });
    const results = response.data.geocodingResults;
    if (results && results.length > 0 && results[0].geometry && results[0].geometry.location) {
      const { lat, lng } = results[0].geometry.location;
      return { lat, lng };
    } else {
      console.log('No coordinates found for the given address.');
      return null;
    }
  } catch (error) {
    console.error('Error during  geocoding:', error.message);
    throw error;
  }
};

exports.getAddressSuggestions = async function (searchText) {
  try {
    const response = await axios.get('https://api.olamaps.io/places/v1/autocomplete', {
      params: {
        input: searchText,
        api_key: 'fUHWaBXykLoE9H39Rb92WwWDVQoGxI7ndbPYlQx8'
      }
    });
    const predictions = response.data?.predictions || [];
    const formattedData = predictions.map(p => ({
      name: p.structured_formatting.main_text,
      secondary_text: p.structured_formatting.secondary_text,
      lat: p.geometry.location.lat,
      lng: p.geometry.location.lng
    }));
    return formattedData;
  } catch (error) {
    console.error('Error during autocomplete:', error.message);
    throw error;
  }
};


exports.getDistanceMatrix = async function (origins, destinations) {
  try {
    const formatCoords = function (points) {
      return points.map(function (p) {
        return p.lat + ',' + p.lng;
      }).join('|');
    };
    const originStr = formatCoords(origins);
    const destinationStr = formatCoords(destinations);
    const response = await axios.get('https://api.olamaps.io/routing/v1/distanceMatrix', {
      params: {
        origins: originStr,
        destinations: destinationStr,
        api_key: 'fUHWaBXykLoE9H39Rb92WwWDVQoGxI7ndbPYlQx8'
      }
    });
    const rows = response.data?.rows || [];
    const formattedData = rows.flatMap((row, originIndex) =>
      row.elements.map((element, destinationIndex) => ({
        origin: origins[originIndex],
        destination: destinations[destinationIndex],
        distance: element.distance,
        duration: element.duration,
        polyline: element.polyline || null
      }))
    );
    return formattedData;
  } catch (error) {
    console.error('Error fetching distance matrix:', error?.response?.data || error.message);
    throw error;
  }
};


exports.getDirections = async function (origin, destination) {
  try {
    const originStr = origin.lat + ',' + origin.lng;
    const destinationStr = destination.lat + ',' + destination.lng;
    const response = await axios.get('https://api.olamaps.io/routing/v1/directions', {
      params: {
        origins: originStr,
        destinations: destinationStr,
        api_key: 'fUHWaBXykLoE9H39Rb92WwWDVQoGxI7ndbPYlQx8'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching directions:', error.response?.data || error.message);
    throw error;
  }
};



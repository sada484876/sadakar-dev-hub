const express = require('express');
const router = express.Router();
const _olaMapService = require('../services/olaMapService');
const _util = require('../services/utilService');

router.post('/getAddressFromCoordinates', getAddressFromCoordinates);
router.post('/getCoordinatesFromAddress', getCoordinatesFromAddress);
router.post('/getAddressSuggestions', getAddressSuggestions);
router.post('/distance-matrix', getDistanceMatrix);

async function getAddressFromCoordinates(req, res, next) {
    if (req.body && req.body.lat && req.body.lng) {
        const address = await _olaMapService.getAddressFromCoordinates(req.body.lat, req.body.lng);
        if (address) {
            return res.json({
                error: false, message: 'Address fetched successfully', data: address,
            });
        } else {
            res.json(_util.error('', 'No address found for the given coordinates.'));
        }
    } else {
        res.json(_util.error('', 'Lat, Lng are mandatory'));
    }
}

async function getCoordinatesFromAddress(req, res, next) {
    if (req.body && req.body.addressId) {
        const result = await _olaMapService.getCoordinatesFromAddress(req.body.addressId);
        if (result) {
            res.json({ success: true, result });
        } else {
            res.json(_util.error('', 'No address found for the given coordinates.'));
        }
    } else {
        res.json(_util.error('', 'addressId are mandatory'));
    }
}

async function getAddressSuggestions(req, res, next) {
    if (req.body && req.body.input) {
        const result = await _olaMapService.getAddressSuggestions(req.body.input);
        if (result) {
            res.json({ success: true, result });
        } else {
            res.json(_util.error('', 'Suggestions fetched successfully'));
        }
    } else {
        res.json(_util.error('', 'input is mandatory'));
    }
}


async function getDistanceMatrix(req, res, next) {
    if (req.body && req.body.origins && req.body.destinations) {
        const result = await _olaMapService.getDistanceMatrix(
            req.body.origins,
            req.body.destinations
        );
        res.json(_util.success(result, 'Distance matrix fetched successfully'));
    } else {
        res.json(_util.error('', 'origins and destinations are mandatory'));
    }
}

async function getDirections(req, res, next) {
    if (req.body && req.body.origins && req.body.destinations) {
        const result = await _olaMapService.getDirections(
            req.body.origin,
            req.body.destination
        );
        console.log(result);
        res.json(_util.success(result, 'Directions fetched successfully'));
    } else {
        res.json(_util.error('', 'origin and destination are mandatory'));
    }
}

module.exports = router;

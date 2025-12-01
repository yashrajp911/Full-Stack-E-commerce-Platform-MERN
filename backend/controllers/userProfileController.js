const User = require('../models/User');

// Add a new shipping address
exports.addShippingAddress = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const newAddress = {
            fullName: req.body.fullName,
            addressLine1: req.body.addressLine1,
            addressLine2: req.body.addressLine2,
            city: req.body.city,
            state: req.body.state,
            postalCode: req.body.postalCode,
            country: req.body.country,
            phoneNumber: req.body.phoneNumber,
            isDefault: req.body.isDefault || false,
        };

        // If this is the first address or isDefault=true, reset others
        if (newAddress.isDefault) {
            user.shippingAddresses.forEach(addr => (addr.isDefault = false));
        }

        user.shippingAddresses.push(newAddress);
        await user.save();

        res.status(201).json({ message: 'Address added successfully', address: newAddress });
    } catch (error) {
        console.error(error);
        res.status(500).send('Server error');
    }
};

// Get all shipping addresses
exports.getShippingAddresses = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('shippingAddresses');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json(user.shippingAddresses);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server error');
    }
};

// Update a shipping address by address ID
exports.updateShippingAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const address = user.shippingAddresses.id(addressId);
        if (!address) return res.status(404).json({ message: 'Address not found' });

        const {
            fullName,
            addressLine1,
            addressLine2,
            city,
            state,
            postalCode,
            country,
            phoneNumber,
            isDefault,
        } = req.body;

        if (fullName !== undefined) address.fullName = fullName;
        if (addressLine1 !== undefined) address.addressLine1 = addressLine1;
        if (addressLine2 !== undefined) address.addressLine2 = addressLine2;
        if (city !== undefined) address.city = city;
        if (state !== undefined) address.state = state;
        if (postalCode !== undefined) address.postalCode = postalCode;
        if (country !== undefined) address.country = country;
        if (phoneNumber !== undefined) address.phoneNumber = phoneNumber;

        if (isDefault !== undefined) {
            if (isDefault) {
                user.shippingAddresses.forEach(addr => (addr.isDefault = false));
                address.isDefault = true;
            } else {
                address.isDefault = false;
            }
        }

        await user.save();
        res.json({ message: 'Address updated successfully', address });
    } catch (error) {
        console.error(error);
        res.status(500).send('Server error');
    }
};

// Delete a shipping address by address ID
exports.deleteShippingAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const address = user.shippingAddresses.id(addressId);
        if (!address) return res.status(404).json({ message: 'Address not found' });

        address.remove();
        await user.save();

        res.json({ message: 'Address deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).send('Server error');
    }
};

// getuser profile
exports.getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server error');
    }
};

// update profile
const bcrypt = require('bcryptjs');

exports.updateUserProfile = async (req, res) => {
    try {
        const { name, password } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (name) user.name = name;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }

        await user.save();
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).send('Server error');
    }
};

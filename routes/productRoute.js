import express from 'express';
import {
    isAdmin,
    requireSignIn
} from '../middlewares/authMiddleware.js';
import {
    braintreePaymentController,
    braintreeTokenController,
    createProductController,
    deleteProductController,
    generateQRCodeController,
    getProductController,
    getSingleProductController,
    productCategoryController,
    productCountController,
    productFiltersController,
    productListController,
    productPhotoController,
    relatedProductController,
    searchProductController,
    updateProductController,
    verifyQRPaymentController
} from '../controllers/productController.js';
import formidable from 'express-formidable';

const router = express.Router();

//routes

router.post('/create-product',
    requireSignIn,
    isAdmin,
    formidable(),
    createProductController
);

//get products
router.get('/get-product', getProductController);

//get single product
router.get('/get-product/:slug', getSingleProductController);

//get photo
router.get('/product-photo/:pid', productPhotoController);

//delete product
router.delete('/delete-product/:pid', deleteProductController);

//update product
router.put('/update-product/:pid', requireSignIn, isAdmin, formidable(), updateProductController);

//filter product
router.post('/product-filters', productFiltersController);

//product count
router.get('/product-count', productCountController);

//product per page
router.get('/product-list/:page', productListController);

//search product
router.get('/search/:keyword', searchProductController);

//similar products
router.get('/related-product/:pid/:cid', relatedProductController);

//category wise product
router.get('/product-category/:slug', productCategoryController);

//payment token
router.get('/braintree/token', braintreeTokenController);

//payment
router.post('/braintree/payment', requireSignIn, braintreePaymentController);

//QR payment routes
router.post('/qr/generate', requireSignIn, generateQRCodeController);
router.post('/qr/verify', requireSignIn, verifyQRPaymentController);

export default router;

import React, { useContext } from 'react'
import { ShopContext } from '../Context/ShopContext'
import { useParams, useLocation } from 'react-router-dom'
import { Breadcrums } from '../Components/Breadcrums/Breadcrums';
import { ProductDisplay } from '../Components/ProductDisplay/ProductDisplay';
import { DescriptionBox } from '../Components/DescriptionBox/DescriptionBox';
import { RelatedProducts } from '../Components/RelatedProducts/RelatedProducts';

export const Product = () => {
    const { all_product } = useContext(ShopContext);
    const { productId } = useParams();
    const location = useLocation();

    const product = all_product.find((e) => e.id === Number(productId));
    const category = location.state?.category || product?.category;

    if (!product) return <div>Product not found</div>;

    return (
        <div>
            <Breadcrums product={product} category={category} />
            <ProductDisplay product={product} category={category} />
            <DescriptionBox />
            <RelatedProducts />
        </div>
    )
}

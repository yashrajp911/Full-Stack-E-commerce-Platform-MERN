import React from 'react'
import './Breadcrums.css'
import arrow_icon from '../Assets/breadcrum_arrow.png'

export const Breadcrums = ({ product, category }) => {
    return (
        <div className="breadcrums">
            HOME <img src={arrow_icon} alt="" />
            SHOP <img src={arrow_icon} alt="" />
            {category?.toUpperCase()} <img src={arrow_icon} alt="" />
            {product.name}
        </div>
    )
}

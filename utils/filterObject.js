module.exports = (obj, ...allowedFields) => {
    const newObj = {}
    Object.keys(obj).forEach(ele => {
        if (allowedFields.includes(ele)) newObj[ele] = obj[ele]
    })
    return newObj
}
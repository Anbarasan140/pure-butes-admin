import React, { useState, useEffect } from 'react'

// material-ui
import { Box, Stack, Typography } from '@mui/material'
import { FileTextOutlined } from '@ant-design/icons'

// third party
import { useFormikContext } from 'formik';
import { useDropzone } from 'react-dropzone';


const fileTypes = ['image/jpeg', 'image/png', 'image/jpg']
const dropzonecontainersx = {
    padding: 4,
    borderRadius: 1,
    textAlign: 'center',
    border: '1px solid #d9d9d9',
    color: '#a4a4a4',
    backgroundColor: '#f1f1f163',
    '& .MuiTypography-root': { color: '#a4a4a4' },
}

/*
* initiate files uploader
*/
const FileUploader = (props) => {
    const formik = useFormikContext();
    const [files, setFiles] = useState([]);
    const [rejectedFiles, setRejectedFiles] = useState([]);

    const maxFiles = props.maxFiles ? props.maxFiles : 20;
    const maxFileSize = maxFiles * 1024 * 1024;
    const fieldName = props.fieldName ? props.fieldName : 'files';
    const maxUploadFiles = props.maxUploadFiles ? props.maxUploadFiles : 12;
    const acceptFileTypes = props.acceptFileTypes ? props.acceptFileTypes : {}

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        maxFiles: maxUploadFiles,
        maxSize: maxFileSize,
        accept: acceptFileTypes,
        onDrop: (acceptedFiles, fileRejections) => {
            // Handle accepted files
            if (acceptedFiles.length > 0) {
                setFiles(
                    acceptedFiles.map((file) =>
                        Object.assign(file, {
                            preview: URL.createObjectURL(file),
                        })
                    )
                );
                formik.setFieldValue(fieldName, acceptedFiles);
            }

            // Handle rejected files
            if (fileRejections.length > 0) {
                setRejectedFiles(fileRejections);
            }
        },
    });

    useEffect(() => {
        if (formik.submitCount > 0 && formik.isValid && !formik.isSubmitting) {
            setFiles([]);
        }
        return () => files.forEach(file => URL.revokeObjectURL(file.preview));
    }, [formik.submitCount, formik.isValid, formik.isSubmitting]);

    const imagepreviewsx = {
        mt: 3,
        pb: 2,
        overflowX: 'auto',
        '& img': { width: 100, height: 100, mr: 1, objectFit: 'cover' }
    };

    return (<>
        <Box {...getRootProps({ className: 'dropzone' })}>
            <input {...getInputProps()} />
            <Box sx={dropzonecontainersx}>
                <Typography>
                    {isDragActive ? 'Drop files here...' : 'Drag and drop files here or click to select files'}
                </Typography>
                {rejectedFiles.length > 0 && (
                    <Typography color="error" style={{ color: 'red' }}>Some files were rejected because they exceed the {maxFiles} MB limit.</Typography>
                )}
            </Box>
        </Box>
        {files && files.map(file => (
            fileTypes.includes(file.type) ? <ImagePreview file={file} key={file.path} imagepreviewsx={imagepreviewsx} /> : <FilesPreview file={file} 
                key={file.path} 
                imagepreviewsx={imagepreviewsx} 
            />
        ))}
    </>);
}

const ImagePreview = ({ file, imagepreviewsx }) => {
    return (
        <Stack direction="row" sx={imagepreviewsx}>
            <Box style={{ maxWidth: '100px' }} >
                <img onLoad={() => {
                    URL.revokeObjectURL(file.preview)
                }}
                    src={`${file.preview}`}
                    alt={`Upload Files`}
                    loading="lazy"
                />
                <Typography variant="body2" color="textSecondary"> {file.name} </Typography>
            </Box>
        </Stack>
    );
}

const FilesPreview = ({ file, imagepreviewsx }) => {
    const filespreviewsx = {
        mr: 1,
        width: 100,
        height: 100,
        borderRadius: 1,
        border: '1px solid #d9d9d9',
        backgroundColor: '#f1f1f163',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        '& svg': { fontSize: '44px', color: '#ff4d4f' }
    };

    return (
        <Stack direction="row" sx={imagepreviewsx}>
            <Stack direction='column'>
                <Box type={file.type} sx={filespreviewsx} >
                    <FileTextOutlined />
                </Box>
                <Typography variant="body2" align="center" sx={{ mt: 1 }}> {file.name} </Typography>
            </Stack>
        </Stack>
    );
}

export default FileUploader